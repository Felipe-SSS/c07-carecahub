import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateMentorDto } from './create-mentor.dto.js';

export class UpdateMentorDto extends PartialType(
  OmitType(CreateMentorDto, ['id'] as const),
  { skipNullProperties: false },
) {}
