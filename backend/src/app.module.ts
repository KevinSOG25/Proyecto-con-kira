import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { buildTypeOrmOptions } from './config/typeorm.config';
import { AuthModule } from './auth/auth.module';
import { SubjectsModule } from './subjects/subjects.module';
import { GradesModule } from './grades/grades.module';
import { CalendarModule } from './calendar/calendar.module';
import { TasksModule } from './tasks/tasks.module';
import { GeminiModule } from './gemini/gemini.module';
import { GmailModule } from './gmail/gmail.module';
import { DocumentsModule } from './documents/documents.module';
import { WeeklyPlansModule } from './weekly-plans/weekly-plans.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { CurriculumModule } from './curriculum/curriculum.module';
import { SchedulesModule } from './schedules/schedules.module';
import { GamesModule } from './games/games.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => buildTypeOrmOptions(config),
    }),
    AuthModule,
    SubjectsModule,
    GradesModule,
    CalendarModule,
    TasksModule,
    GeminiModule,
    GmailModule,
    DocumentsModule,
    WeeklyPlansModule,
    AnalyticsModule,
    CurriculumModule,
    SchedulesModule,
    GamesModule,
  ],
})
export class AppModule {}
