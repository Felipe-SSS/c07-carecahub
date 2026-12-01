import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class FindGroupMemberDto {
  @ApiPropertyOptional({ example: 1, description: 'Filtra pelo identificador do grupo' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  groupId?: number;
}
