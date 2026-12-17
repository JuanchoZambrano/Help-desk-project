import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { MetricsModule } from '../metrics/metrics.module.js';

@Module({
  imports: [NotificationsModule, MetricsModule],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule { }
