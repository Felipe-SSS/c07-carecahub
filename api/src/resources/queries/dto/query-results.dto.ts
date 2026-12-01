import { ApiProperty } from '@nestjs/swagger';

export class StudentProfileDto {
  @ApiProperty({ example: 7 })
  userId!: number;

  @ApiProperty({ example: 'Ana Costa' })
  name!: string;

  @ApiProperty({ example: 20007 })
  registration!: number;

  @ApiProperty({ example: 'A' })
  classroom!: string;
}

export class MentorProfileDto {
  @ApiProperty({ example: 3 })
  userId!: number;

  @ApiProperty({ example: 'Bruno Alves' })
  name!: string;

  @ApiProperty({ example: 30003 })
  registration!: number;

  @ApiProperty({ example: 'Wednesday, 14:00–16:00' })
  consultationHours!: string;
}

class GroupResultDto {
  @ApiProperty({ example: 1 })
  groupId!: number;

  @ApiProperty({ description: 'Friendly ID of the group', example: 'C07' })
  groupName!: string;
}

class ProjectResultDto {
  @ApiProperty({ example: 10 })
  projectId!: number;

  @ApiProperty({ example: 'CarecaHub' })
  projectName!: string;
}

export class GroupProjectDto extends GroupResultDto {
  @ApiProperty({ example: 10 })
  projectId!: number;

  @ApiProperty({ example: 'CarecaHub' })
  projectName!: string;
}

export class ProjectRepositoryDto extends ProjectResultDto {
  @ApiProperty({ example: 5 })
  repositoryId!: number;

  @ApiProperty({ example: 'https://github.com/organization/api' })
  githubUrl!: string;
}

export class ProjectTicketDto extends ProjectResultDto {
  @ApiProperty({ example: 42 })
  ticketId!: number;

  @ApiProperty({ example: 'Add a project board' })
  title!: string;

  @ApiProperty({ example: 'TODO' })
  column!: string;
}

export class AssigneeWorkloadDto {
  @ApiProperty({ example: 7 })
  userId!: number;

  @ApiProperty({ example: 'Ana Costa' })
  name!: string;

  @ApiProperty({ example: 2 })
  ticketCount!: number;
}

export class GroupRosterDto extends GroupResultDto {
  @ApiProperty({ example: 7 })
  studentId!: number;

  @ApiProperty({ example: 'Ana Costa' })
  studentName!: string;

  @ApiProperty({ example: true })
  isLeader!: boolean;
}

export class StudentMembershipDto {
  @ApiProperty({ example: 7 })
  studentId!: number;

  @ApiProperty({ example: 'Ana Costa' })
  studentName!: string;

  @ApiProperty({ example: 2 })
  groupCount!: number;
}

export class StudentTeammateDto extends GroupResultDto {
  @ApiProperty({ example: 7 })
  studentId!: number;

  @ApiProperty({ example: 'Ana Costa' })
  studentName!: string;

  @ApiProperty({ example: 8 })
  teammateId!: number;

  @ApiProperty({ example: 'Lucas Rocha' })
  teammateName!: string;
}
