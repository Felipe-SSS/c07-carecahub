import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, IsUrl, MaxLength, Min } from 'class-validator';

export class CreateRepositoryDto {
  @ApiProperty({ type: Number, example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  projectId: number;

  @ApiProperty({
    type: String,
    example: 'https://github.com/c07/carecahub',
    maxLength: 50,
  })
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  @MaxLength(50)
  githubUrl: string;

  @ApiProperty({ type: Number, enum: [0, 1], example: 1 })
  @IsIn([0, 1])
  includedInOrganization: 0 | 1;
}
