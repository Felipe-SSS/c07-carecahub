import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, Max, Min, ValidateIf } from 'class-validator';

export class CreateGroupMemberDto {
  @ApiProperty({ example: 1, description: 'Identificador do grupo' })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  groupId: number;

  @ApiProperty({ example: 2, description: 'Identificador do estudante' })
  @IsInt()
  @Min(1)
  @Max(2147483647)
  studentId: number;

  @ApiPropertyOptional({
    type: Boolean,
    default: false,
    description: 'Indica se o estudante é líder do grupo',
  })
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsBoolean()
  isLeader?: boolean;
}
