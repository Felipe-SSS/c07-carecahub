import { PartialType } from '@nestjs/swagger';
import { CreateRepositoryDto } from './create-repository.dto.js';

export class UpdateRepositoryDto extends PartialType(CreateRepositoryDto, {
  skipNullProperties: false,
}) {}
