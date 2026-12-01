import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { teachers } from '../../drizzle/schema/entities/teacher.js';
import { users } from '../../drizzle/schema/entities/user.js';
import { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { isUniqueViolation } from '../../utils/query-violations.js';
import { CreateTeacherDto } from './dto/create-teacher.dto.js';
import { FindTeacherDto } from './dto/find-teacher.dto.js';
import { UpdateTeacherDto } from './dto/update-teacher.dto.js';
import { TeacherEntity } from './entities/teacher.entity.js';

const teacherFields = { id: teachers.id, consultationHours: teachers.consultationHours };

@Injectable()
export class TeacherService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async create(dto: CreateTeacherDto): Promise<TeacherEntity> {
    await this.assertActiveUser(dto.id);
    try {
      await this.drizzleService.db.insert(teachers).values(dto).$returningId();
    } catch (error) {
      this.throwConflict(error);
    }
    return this.findOne(dto.id);
  }

  async findAll({ consultationHours }: FindTeacherDto = {}): Promise<TeacherEntity[]> {
    const result = await this.drizzleService.db.select(teacherFields).from(teachers)
      .where(consultationHours === undefined ? undefined : eq(teachers.consultationHours, consultationHours));
    return result.map((teacher) => new TeacherEntity(teacher));
  }

  async findOne(id: number): Promise<TeacherEntity> {
    const [teacher] = await this.drizzleService.db.select(teacherFields).from(teachers).where(eq(teachers.id, id));
    if (!teacher) throw new NotFoundException(`Teacher with id ${id} was not found`);
    return new TeacherEntity(teacher);
  }

  async update(id: number, dto: UpdateTeacherDto): Promise<TeacherEntity> {
    const current = await this.findOne(id);
    if (Object.values(dto).every((value) => value === undefined)) return current;
    try {
      await this.drizzleService.db.update(teachers).set(dto).where(eq(teachers.id, id));
    } catch (error) {
      this.throwConflict(error);
    }
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.drizzleService.db.delete(teachers).where(eq(teachers.id, id));
  }

  private async assertActiveUser(id: number): Promise<void> {
    const [user] = await this.drizzleService.db.select({ id: users.id }).from(users)
      .where(and(eq(users.id, id), isNull(users.deletedAt)));
    if (!user) throw new NotFoundException(`Active user with id ${id} was not found`);
  }

  private throwConflict(error: unknown): never {
    if (isUniqueViolation(error)) throw new ConflictException('Teacher already exists for this user');
    throw error;
  }
}
