import { IsString, IsInt, IsOptional, IsPositive } from 'class-validator';

export class CreateCourseDto {
  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  @IsPositive()
  max_capacity!: number;
}

export class UpdateCourseDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  @IsPositive()
  @IsOptional()
  max_capacity?: number;
}

export class CourseResponseDto {
  id!: number;
  title!: string;
  description!: string;
  max_capacity!: number;
  createdAt!: Date;
}
