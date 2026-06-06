import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';

// Modules
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { StudentModule } from './student/student.module';
import { CourseModule } from './course/course.module';
import { EnrollmentModule } from './enrollment/enrollment.module';

// Entities
import { Admin } from './admin/entities/admin.entity';
import { Student } from './student/entities/student.entity';
import { Course } from './course/entities/course.entity';
import { Enrollment } from './enrollment/entities/enrollment.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || 'Namra@123@dhol',
      database: process.env.DB_DATABASE || 'simbiotik_app',

      entities: [
        Admin,
        Student,
        Course,
        Enrollment,
      ],

      synchronize: false,
      logging: process.env.NODE_ENV === 'development',
    }),

    AuthModule,
    AdminModule,
    StudentModule,
    CourseModule,
    EnrollmentModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}