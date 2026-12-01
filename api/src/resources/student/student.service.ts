import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { students } from '../../drizzle/schema/entities/student.js';
import { users } from '../../drizzle/schema/entities/user.js';
import { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { isForeignKeyViolation, isUniqueViolation } from '../../utils/query-violations.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { FindStudentDto } from './dto/find-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { StudentEntity } from './entities/student.entity.js';

const studentFields = { id: students.id, registration: students.registration, classroom: students.classroom };

@Injectable()
export class StudentService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async create(dto: CreateStudentDto): Promise<StudentEntity> {
    await this.assertActiveUser(dto.id);
    try {
      await this.drizzleService.db.insert(students).values(dto).$returningId();
    } catch (error) {
      this.throwConflict(error);
    }
    return this.findOne(dto.id);
  }

  async findAll({ registration }: FindStudentDto = {}): Promise<StudentEntity[]> {
    const result = await this.drizzleService.db.select(studentFields).from(students)
      .where(registration === undefined ? undefined : eq(students.registration, registration));
    return result.map((student) => new StudentEntity(student));
  }

  async findOne(id: number): Promise<StudentEntity> {
    const [student] = await this.drizzleService.db.select(studentFields).from(students).where(eq(students.id, id));
    if (!student) throw new NotFoundException(`Student with id ${id} was not found`);
    return new StudentEntity(student);
  }

  async update(id: number, dto: UpdateStudentDto): Promise<StudentEntity> {
    const current = await this.findOne(id);
    if (Object.values(dto).every((value) => value === undefined)) return current;
    try {
      await this.drizzleService.db.update(students).set(dto).where(eq(students.id, id));
    } catch (error) {
      this.throwConflict(error);
    }
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    try {
      await this.drizzleService.db.delete(students).where(eq(students.id, id));
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw new ConflictException('Remove the group memberships before deleting this student');
      }
      throw error;
    }
  }

  private async assertActiveUser(id: number): Promise<void> {
    const [user] = await this.drizzleService.db.select({ id: users.id }).from(users)
      .where(and(eq(users.id, id), isNull(users.deletedAt)));
    if (!user) throw new NotFoundException(`Active user with id ${id} was not found`);
  }

  private throwConflict(error: unknown): never {
    if (isUniqueViolation(error)) throw new ConflictException('Student registration is already in use');
    throw error;
  }
}
