import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from './entities/student.entity';
import { RegisterStudentDto, UpdateStudentDto, StudentResponseDto } from './dto/student.dto';

@Injectable()
export class StudentService {
  constructor(
    @InjectRepository(Student)
    private readonly studentRepository: Repository<Student>,
  ) {}

  async register(registerStudentDto: RegisterStudentDto): Promise<StudentResponseDto> {
    const existingStudent = await this.studentRepository.findOne({
      where: { email: registerStudentDto.email },
    });

    if (existingStudent) {
      throw new BadRequestException('Student with this email already exists');
    }

    const student = this.studentRepository.create(registerStudentDto);
    const savedStudent = await this.studentRepository.save(student);

    return this.mapToStudentResponse(savedStudent);
  }

  async findAll(): Promise<StudentResponseDto[]> {
    const students = await this.studentRepository.find();
    return students.map((student) => this.mapToStudentResponse(student));
  }

  async findById(id: number): Promise<StudentResponseDto> {
    const student = await this.studentRepository.findOne({ where: { id } });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return this.mapToStudentResponse(student);
  }

  async update(id: number, updateStudentDto: UpdateStudentDto): Promise<StudentResponseDto> {
    const student = await this.studentRepository.findOne({ where: { id } });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    Object.assign(student, updateStudentDto);
    const updatedStudent = await this.studentRepository.save(student);

    return this.mapToStudentResponse(updatedStudent);
  }

  async delete(id: number): Promise<void> {
    const student = await this.studentRepository.findOne({ where: { id } });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    await this.studentRepository.remove(student);
  }

  private mapToStudentResponse(student: Student): StudentResponseDto {
    return {
      id: student.id,
      full_name: student.full_name,
      email: student.email,
      createdAt: student.createdAt,
    };
  }
}
