import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateTicketDto } from './create-ticket.dto.js';

export class UpdateTicketDto extends PartialType(
  OmitType(CreateTicketDto, ['creatorId'] as const),
  { skipNullProperties: false },
) {}
