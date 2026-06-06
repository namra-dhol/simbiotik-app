import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Enrollment } from './entities/enrollment.entity';
import { Student } from '../student/entities/student.entity';
import { Course } from '../course/entities/course.entity';
import { EnrollStudentDto, UpdateEnrollmentDto, EnrollmentResponseDto } from './dto/enrollment.dto';
import { CourseService } from '../course/course.service';

@Injectable()
export class EnrollmentService {
  constructor(
    @InjectRepository(Enrollment)
    private readonly enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(Student)
    private readonly studentRepository: Repository<Student>,
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
    private readonly courseService: CourseService,
  ) {}

  /**
   * Enrolls a student into a course with safeguards:
   * 1. Checks if student exists
   * 2. Checks if course exists
   * 3. Prevents duplicate enrollments (same student-course combination)
   * 4. Checks if course has available capacity
   */
  async enrollStudent(enrollDto: EnrollStudentDto): Promise<EnrollmentResponseDto> {
    const { studentId, courseId } = enrollDto;

    // Validate student exists
    const student = await this.studentRepository.findOne({ where: { id: studentId } });
    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Validate course exists
    const course = await this.courseRepository.findOne({ where: { id: courseId } });
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // SAFEGUARD 1: Check if student is already enrolled in the same course
    const existingEnrollment = await this.enrollmentRepository.findOne({
      where: {
        studentId,
        courseId,
      },
    });

    if (existingEnrollment) {
      throw new ConflictException(
        'Student is already enrolled in this course',
      );
    }

    // SAFEGUARD 2: Check if course has reached maximum capacity
    const capacityInfo = await this.courseService.checkCapacity(courseId);
    if (!capacityInfo.hasCapacity) {
      throw new BadRequestException(
        `Course has reached maximum capacity of ${capacityInfo.max} students`,
      );
    }

    // Create enrollment
    const enrollment = this.enrollmentRepository.create({
      studentId,
      courseId,
    });

    const savedEnrollment = await this.enrollmentRepository.save(enrollment);

    return this.mapToEnrollmentResponse(savedEnrollment);
  }

  async findAll(): Promise<EnrollmentResponseDto[]> {
    const enrollments = await this.enrollmentRepository.find();
    return enrollments.map((enrollment) => this.mapToEnrollmentResponse(enrollment));
  }

  async findById(id: number): Promise<EnrollmentResponseDto> {
    const enrollment = await this.enrollmentRepository.findOne({ where: { id } });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    return this.mapToEnrollmentResponse(enrollment);
  }

  async findByStudent(studentId: number): Promise<EnrollmentResponseDto[]> {
    const enrollments = await this.enrollmentRepository.find({
      where: { studentId },
    });

    return enrollments.map((enrollment) => this.mapToEnrollmentResponse(enrollment));
  }

  async findByCourse(courseId: number): Promise<EnrollmentResponseDto[]> {
    const enrollments = await this.enrollmentRepository.find({
      where: { courseId },
    });

    return enrollments.map((enrollment) => this.mapToEnrollmentResponse(enrollment));
  }

  async update(id: number, updateEnrollmentDto: UpdateEnrollmentDto): Promise<EnrollmentResponseDto> {
    const enrollment = await this.enrollmentRepository.findOne({ where: { id } });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    Object.assign(enrollment, updateEnrollmentDto);
    const updatedEnrollment = await this.enrollmentRepository.save(enrollment);

    return this.mapToEnrollmentResponse(updatedEnrollment);
  }

  async delete(id: number): Promise<void> {
    const enrollment = await this.enrollmentRepository.findOne({ where: { id } });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    await this.enrollmentRepository.remove(enrollment);
  }

  private mapToEnrollmentResponse(enrollment: Enrollment): EnrollmentResponseDto {
    return {
      id: enrollment.id,
      studentId: enrollment.studentId,
      courseId: enrollment.courseId,
      enrolledAt: enrollment.enrolledAt,
    };
  }
}
