import { Module } from '@nestjs/common';
import {
  ManyToManyQueriesController,
  OneToManyQueriesController,
  OneToOneQueriesController,
} from './queries.controller.js';
import { QueriesService } from './queries.service.js';

@Module({
  controllers: [
    OneToOneQueriesController,
    OneToManyQueriesController,
    ManyToManyQueriesController,
  ],
  providers: [QueriesService],
})
export class QueriesModule {}
