import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { mentors } from '../../drizzle/schema/entities/mentor.js';
import { users } from '../../drizzle/schema/entities/user.js';
import { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { isUniqueViolation } from '../../utils/query-violations.js';
import { CreateMentorDto } from './dto/create-mentor.dto.js';
import { FindMentorDto } from './dto/find-mentor.dto.js';
import { UpdateMentorDto } from './dto/update-mentor.dto.js';
import { MentorEntity } from './entities/mentor.entity.js';

const mentorFields = { id: mentors.id, registration: mentors.registration, consultationHours: mentors.consultationHours };

@Injectable()
export class MentorService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async create(dto: CreateMentorDto): Promise<MentorEntity> {
    await this.assertActiveUser(dto.id);
    try {
      await this.drizzleService.db.insert(mentors).values(dto).$returningId();
    } catch (error) {
      this.throwConflict(error);
    }
    return this.findOne(dto.id);
  }

  async findAll({ registration }: FindMentorDto = {}): Promise<MentorEntity[]> {
    const result = await this.drizzleService.db.select(mentorFields).from(mentors)
      .where(registration === undefined ? undefined : eq(mentors.registration, registration));
    return result.map((mentor) => new MentorEntity(mentor));
  }

  async findOne(id: number): Promise<MentorEntity> {
    const [mentor] = await this.drizzleService.db.select(mentorFields).from(mentors).where(eq(mentors.id, id));
    if (!mentor) throw new NotFoundException(`Mentor with id ${id} was not found`);
    return new MentorEntity(mentor);
  }

  async update(id: number, dto: UpdateMentorDto): Promise<MentorEntity> {
    const current = await this.findOne(id);
    if (Object.values(dto).every((value) => value === undefined)) return current;
    try {
      await this.drizzleService.db.update(mentors).set(dto).where(eq(mentors.id, id));
    } catch (error) {
      this.throwConflict(error);
    }
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.drizzleService.db.delete(mentors).where(eq(mentors.id, id));
  }

  private async assertActiveUser(id: number): Promise<void> {
    const [user] = await this.drizzleService.db.select({ id: users.id }).from(users)
      .where(and(eq(users.id, id), isNull(users.deletedAt)));
    if (!user) throw new NotFoundException(`Active user with id ${id} was not found`);
  }

  private throwConflict(error: unknown): never {
    if (isUniqueViolation(error)) throw new ConflictException('Mentor registration is already in use');
    throw error;
  }
}
