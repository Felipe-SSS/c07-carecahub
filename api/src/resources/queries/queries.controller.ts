import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AssigneeWorkloadDto,
  GroupProjectDto,
  GroupRosterDto,
  MentorProfileDto,
  ProjectRepositoryDto,
  ProjectTicketDto,
  StudentMembershipDto,
  StudentProfileDto,
  StudentTeammateDto,
} from './dto/query-results.dto.js';
import { QueriesService } from './queries.service.js';

@ApiTags('Queries - 1:1')
@Controller('queries/one-to-one')
export class OneToOneQueriesController {
  constructor(private readonly queriesService: QueriesService) {}

  @Get('student-profiles')
  @ApiOperation({
    summary:
      'List student profiles with their names, registrations and classrooms',
  })
  @ApiOkResponse({ type: [StudentProfileDto] })
  studentProfiles(): Promise<StudentProfileDto[]> {
    return this.queriesService.studentProfiles();
  }

  @Get('mentor-profiles')
  @ApiOperation({
    summary:
      'List mentor profiles with their registrations and consultation hours',
  })
  @ApiOkResponse({ type: [MentorProfileDto] })
  mentorProfiles(): Promise<MentorProfileDto[]> {
    return this.queriesService.mentorProfiles();
  }

  @Get('group-projects')
  @ApiOperation({ summary: 'List groups and the projects assigned to them' })
  @ApiOkResponse({ type: [GroupProjectDto] })
  groupProjects(): Promise<GroupProjectDto[]> {
    return this.queriesService.groupProjects();
  }
}

@ApiTags('Queries - 1:N')
@Controller('queries/one-to-many')
export class OneToManyQueriesController {
  constructor(private readonly queriesService: QueriesService) {}

  @Get('project-repositories')
  @ApiOperation({
    summary: 'List GitHub repositories with the projects they belong to',
  })
  @ApiOkResponse({ type: [ProjectRepositoryDto] })
  projectRepositories(): Promise<ProjectRepositoryDto[]> {
    return this.queriesService.projectRepositories();
  }

  @Get('project-tickets')
  @ApiOperation({ summary: 'List tickets with their project and board column' })
  @ApiOkResponse({ type: [ProjectTicketDto] })
  projectTickets(): Promise<ProjectTicketDto[]> {
    return this.queriesService.projectTickets();
  }

  @Get('assignee-workloads')
  @ApiOperation({
    summary: 'Count assigned tickets per user, including users with no tickets',
  })
  @ApiOkResponse({ type: [AssigneeWorkloadDto] })
  assigneeWorkloads(): Promise<AssigneeWorkloadDto[]> {
    return this.queriesService.assigneeWorkloads();
  }
}

@ApiTags('Queries - N:N')
@Controller('queries/many-to-many')
export class ManyToManyQueriesController {
  constructor(private readonly queriesService: QueriesService) {}

  @Get('group-rosters')
  @ApiOperation({ summary: 'List the students and leaders in each group' })
  @ApiOkResponse({ type: [GroupRosterDto] })
  groupRosters(): Promise<GroupRosterDto[]> {
    return this.queriesService.groupRosters();
  }

  @Get('student-memberships')
  @ApiOperation({
    summary: 'Count groups per student, including students with no groups',
  })
  @ApiOkResponse({ type: [StudentMembershipDto] })
  studentMemberships(): Promise<StudentMembershipDto[]> {
    return this.queriesService.studentMemberships();
  }

  @Get('student-teammates')
  @ApiOperation({
    summary: 'List each pair of teammates once for every group they share',
  })
  @ApiOkResponse({ type: [StudentTeammateDto] })
  studentTeammates(): Promise<StudentTeammateDto[]> {
    return this.queriesService.studentTeammates();
  }
}
