import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, isNull, getTableColumns } from 'drizzle-orm';
import { tickets } from '../../drizzle/schema/entities/ticket.js';
import { users } from '../../drizzle/schema/entities/user.js';
import {
  DrizzleService,
  type DrizzleTransactionClient,
} from '../../providers/drizzle/drizzle.service.js';
import { isForeignKeyViolation } from '../../utils/query-violations.js';
import { assertActiveProject } from '../project/active-project.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { FindTicketDto } from './dto/find-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { TicketEntity } from './entities/ticket.entity.js';

const ticketFields = getTableColumns(tickets);

@Injectable()
export class TicketService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async create(dto: CreateTicketDto): Promise<TicketEntity> {
    const now = new Date();
    const [{ id }] = await this.drizzleService.db
      .transaction(async (transaction) => {
        await assertActiveProject(transaction, dto.projectId);
        await this.assertActiveUser(transaction, dto.creatorId, 'Creator');
        if (dto.assigneeId != null)
          await this.assertActiveUser(transaction, dto.assigneeId, 'Assignee');

        return transaction
          .insert(tickets)
          .values({ ...dto, createdAt: now, updatedAt: now })
          .$returningId();
      })
      .catch(this.throwForeignKeyConflict);
    return this.findOne(id);
  }

  async findAll({ projectId }: FindTicketDto = {}): Promise<TicketEntity[]> {
    const result = await this.drizzleService.db
      .select(ticketFields)
      .from(tickets)
      .where(and(isNull(tickets.deletedAt), projectId === undefined ? undefined : eq(tickets.projectId, projectId)));
    return result.map((ticket) => new TicketEntity(ticket));
  }

  async findOne(id: number): Promise<TicketEntity> {
    const [ticket] = await this.drizzleService.db
      .select(ticketFields)
      .from(tickets)
      .where(and(eq(tickets.id, id), isNull(tickets.deletedAt)));
    if (!ticket)
      throw new NotFoundException(`Ticket with id ${id} was not found`);
    return new TicketEntity(ticket);
  }

  async update(id: number, dto: UpdateTicketDto): Promise<TicketEntity> {
    const ticket = await this.findOne(id);
    if (Object.values(dto).every((value) => value === undefined)) return ticket;
    await this.drizzleService.db
      .transaction(async (transaction) => {
        if (dto.projectId !== undefined)
          await assertActiveProject(transaction, dto.projectId);
        if (dto.assigneeId != null)
          await this.assertActiveUser(transaction, dto.assigneeId, 'Assignee');

        return transaction
          .update(tickets)
          .set({ ...dto, updatedAt: new Date() })
          .where(and(eq(tickets.id, id), isNull(tickets.deletedAt)));
      })
      .catch(this.throwForeignKeyConflict);
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    const [result] = await this.drizzleService.db
      .update(tickets)
      .set({ deletedAt: new Date() })
      .where(and(eq(tickets.id, id), isNull(tickets.deletedAt)));
    if (!result.affectedRows)
      throw new NotFoundException(`Ticket with id ${id} was not found`);
  }

  private async assertActiveUser(
    transaction: DrizzleTransactionClient,
    id: number,
    role: string,
  ): Promise<void> {
    const [user] = await transaction
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.id, id), isNull(users.deletedAt)))
      .for('share');
    if (!user)
      throw new NotFoundException(`${role} with id ${id} was not found`);
  }

  private throwForeignKeyConflict(error: unknown): never {
    if (isForeignKeyViolation(error)) {
      throw new ConflictException('A ticket reference is no longer available');
    }
    throw error;
  }
}
