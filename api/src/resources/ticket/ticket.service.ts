import { Injectable, NotFoundException } from '@nestjs/common';
import { and, eq, isNull, getTableColumns } from 'drizzle-orm';
import { tickets } from '../../drizzle/schema/entities/ticket.js';
import { DrizzleService } from '../../providers/drizzle/drizzle.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { TicketEntity } from './entities/ticket.entity.js';

const ticketFields = getTableColumns(tickets);

@Injectable()
export class TicketService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async create(dto: CreateTicketDto): Promise<TicketEntity> {
    const now = new Date();
    const [{ id }] = await this.drizzleService.db
      .insert(tickets)
      .values({ ...dto, createdAt: now, updatedAt: now })
      .$returningId();
    return this.findOne(id);
  }

  async findAll(): Promise<TicketEntity[]> {
    const result = await this.drizzleService.db
      .select(ticketFields)
      .from(tickets)
      .where(isNull(tickets.deletedAt));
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
    await this.findOne(id);
    await this.drizzleService.db
      .update(tickets)
      .set({ ...dto, updatedAt: new Date() })
      .where(and(eq(tickets.id, id), isNull(tickets.deletedAt)));
    return this.findOne(id);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.drizzleService.db
      .update(tickets)
      .set({ deletedAt: new Date() })
      .where(and(eq(tickets.id, id), isNull(tickets.deletedAt)));
  }
}
