import { IsNumber, IsPositive } from 'class-validator';

export class EnrollStudentDto {
  @IsNumber()
  @IsPositive()
  studentId!: number;

  @IsNumber()
  @IsPositive()
  courseId!: number;
}

export class UpdateEnrollmentDto {}

export class EnrollmentResponseDto {
  id!: number;
  studentId!: number;
  courseId!: number;
  enrolledAt!: Date;
}
