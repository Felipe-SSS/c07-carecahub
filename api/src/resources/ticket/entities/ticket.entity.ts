import type { Ticket } from '@db';
import { ApiProperty } from '@nestjs/swagger';

export class TicketEntity implements Ticket {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 2 })
  projectId: number;

  @ApiProperty({ example: 3, nullable: true, type: Number })
  assigneeId: number | null;

  @ApiProperty({ example: 4 })
  creatorId: number;

  @ApiProperty({ example: 'Implement authentication' })
  title: string;

  @ApiProperty({
    example: 'Implement JWT authentication endpoints',
    nullable: true,
    type: String,
  })
  description: string | null;

  @ApiProperty({
    example: '2026-12-15T18:00:00.000Z',
    nullable: true,
    type: Date,
  })
  dueDate: Date | null;

  @ApiProperty({ example: 'TODO' })
  column: string;

  @ApiProperty({ example: '2026-12-01T11:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-12-01T11:00:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ example: null, nullable: true, type: Date })
  deletedAt: Date | null;

  constructor(ticket: Ticket) {
    Object.assign(this, ticket);
  }
}
