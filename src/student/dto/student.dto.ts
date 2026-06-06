import { IsEmail, IsString, IsOptional } from 'class-validator';

export class RegisterStudentDto {
  @IsString()
  full_name!: string;

  @IsEmail()
  email!: string;
}

export class UpdateStudentDto {
  @IsString()
  @IsOptional()
  full_name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;
}

export class StudentResponseDto {
  id!: number;
  full_name!: string;
  email!: string;
  createdAt!: Date;
}
