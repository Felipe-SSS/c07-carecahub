import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DrizzleModule } from './providers/drizzle/drizzle.module.js';
import { GroupMemberModule } from './resources/group-member/group-member.module.js';
import { GroupModule } from './resources/group/group.module.js';
import { MentorModule } from './resources/mentor/mentor.module.js';
import { ProjectModule } from './resources/project/project.module.js';
import { QueriesModule } from './resources/queries/queries.module.js';
import { RepositoryModule } from './resources/repository/repository.module.js';
import { StudentModule } from './resources/student/student.module.js';
import { TeacherModule } from './resources/teacher/teacher.module.js';
import { TicketModule } from './resources/ticket/ticket.module.js';
import { UserModule } from './resources/user/user.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();
const observeAppKey = process.env.OBSERVE_APP_KEY;
const observeAppSecret = process.env.OBSERVE_APP_SECRET;
export const isObserveConfigured = Boolean(observeAppKey && observeAppSecret);

@Module({
  imports: [
    ...(observeAppKey && observeAppSecret
      ? [
          ObserveModule.forRoot({
            appKey: observeAppKey,
            appSecret: observeAppSecret,
            runtimeMetrics: !process.versions?.['webcontainer'],
            serviceId: 'nest-typescript-starter',
          }),
        ]
      : []),
    DrizzleModule,
    GroupMemberModule,
    GroupModule,
    MentorModule,
    ProjectModule,
    QueriesModule,
    RepositoryModule,
    StudentModule,
    TeacherModule,
    TicketModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
