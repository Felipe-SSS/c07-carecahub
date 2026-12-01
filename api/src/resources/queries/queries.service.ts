import { Injectable } from '@nestjs/common';
import { and, asc, count, desc, eq, isNull, lt, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/mysql-core';
import {
  groupMembers,
  groups,
  mentors,
  projects,
  repositories,
  students,
  tickets,
  users,
} from '../../drizzle/schema/entities/index.js';
import { DrizzleService } from '../../providers/drizzle/drizzle.service.js';

@Injectable()
export class QueriesService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async studentProfiles() {
    return this.drizzleService.db
      .select({
        userId: users.id,
        name: users.name,
        registration: students.registration,
        classroom: students.classroom,
      })
      .from(students)
      .innerJoin(users, eq(students.id, users.id))
      .where(isNull(users.deletedAt))
      .orderBy(asc(users.id));
  }

  async mentorProfiles() {
    return this.drizzleService.db
      .select({
        userId: users.id,
        name: users.name,
        registration: mentors.registration,
        consultationHours: mentors.consultationHours,
      })
      .from(mentors)
      .innerJoin(users, eq(mentors.id, users.id))
      .where(isNull(users.deletedAt))
      .orderBy(asc(users.id));
  }

  async groupProjects() {
    return this.drizzleService.db
      .select({
        groupId: groups.id,
        groupName: groups.friendlyId,
        projectId: projects.id,
        projectName: projects.name,
      })
      .from(groups)
      .innerJoin(projects, eq(groups.projectId, projects.id))
      .where(and(isNull(groups.deletedAt), isNull(projects.deletedAt)))
      .orderBy(asc(groups.id));
  }

  async projectRepositories() {
    return this.drizzleService.db
      .select({
        projectId: projects.id,
        projectName: projects.name,
        repositoryId: repositories.id,
        githubUrl: repositories.githubUrl,
      })
      .from(projects)
      .innerJoin(repositories, eq(projects.id, repositories.projectId))
      .where(and(isNull(projects.deletedAt), isNull(repositories.deletedAt)))
      .orderBy(asc(projects.id), asc(repositories.id));
  }

  async projectTickets() {
    return this.drizzleService.db
      .select({
        projectId: projects.id,
        projectName: projects.name,
        ticketId: tickets.id,
        title: tickets.title,
        column: tickets.column,
      })
      .from(projects)
      .innerJoin(tickets, eq(projects.id, tickets.projectId))
      .where(and(isNull(projects.deletedAt), isNull(tickets.deletedAt)))
      .orderBy(asc(projects.id), asc(tickets.id));
  }

  async assigneeWorkloads() {
    const ticketCount = count(projects.id);

    return this.drizzleService.db
      .select({ userId: users.id, name: users.name, ticketCount })
      .from(users)
      .leftJoin(
        tickets,
        and(eq(users.id, tickets.assigneeId), isNull(tickets.deletedAt)),
      )
      .leftJoin(
        projects,
        and(eq(tickets.projectId, projects.id), isNull(projects.deletedAt)),
      )
      .where(isNull(users.deletedAt))
      .groupBy(users.id, users.name)
      .orderBy(desc(ticketCount), asc(users.id));
  }

  async groupRosters() {
    return this.drizzleService.db
      .select({
        groupId: groups.id,
        groupName: groups.friendlyId,
        studentId: students.id,
        studentName: users.name,
        isLeader: sql`${groupMembers.isLeader}`.mapWith({
          mapFromDriverValue: (value: number | string) => Number(value) !== 0,
        }),
      })
      .from(groups)
      .innerJoin(groupMembers, eq(groups.id, groupMembers.groupId))
      .innerJoin(students, eq(groupMembers.studentId, students.id))
      .innerJoin(users, eq(students.id, users.id))
      .where(and(isNull(groups.deletedAt), isNull(users.deletedAt)))
      .orderBy(asc(groups.id), desc(groupMembers.isLeader), asc(students.id));
  }

  async studentMemberships() {
    const groupCount = count(groups.id);

    return this.drizzleService.db
      .select({ studentId: students.id, studentName: users.name, groupCount })
      .from(students)
      .innerJoin(users, eq(students.id, users.id))
      .leftJoin(groupMembers, eq(students.id, groupMembers.studentId))
      .leftJoin(
        groups,
        and(eq(groupMembers.groupId, groups.id), isNull(groups.deletedAt)),
      )
      .where(isNull(users.deletedAt))
      .groupBy(students.id, users.name)
      .orderBy(desc(groupCount), asc(students.id));
  }

  async studentTeammates() {
    const teammateMembers = alias(groupMembers, 'teammate_member');
    const teammateUsers = alias(users, 'teammate_user');

    return this.drizzleService.db
      .select({
        groupId: groups.id,
        groupName: groups.friendlyId,
        studentId: groupMembers.studentId,
        studentName: users.name,
        teammateId: teammateMembers.studentId,
        teammateName: teammateUsers.name,
      })
      .from(groups)
      .innerJoin(groupMembers, eq(groups.id, groupMembers.groupId))
      .innerJoin(
        teammateMembers,
        and(
          eq(groupMembers.groupId, teammateMembers.groupId),
          lt(groupMembers.studentId, teammateMembers.studentId),
        ),
      )
      .innerJoin(users, eq(groupMembers.studentId, users.id))
      .innerJoin(teammateUsers, eq(teammateMembers.studentId, teammateUsers.id))
      .where(
        and(
          isNull(groups.deletedAt),
          isNull(users.deletedAt),
          isNull(teammateUsers.deletedAt),
        ),
      )
      .orderBy(
        asc(groups.id),
        asc(groupMembers.studentId),
        asc(teammateMembers.studentId),
      );
  }
}
