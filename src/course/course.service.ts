import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { CreateCourseDto, UpdateCourseDto, CourseResponseDto } from './dto/course.dto';

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
  ) {}

  async create(createCourseDto: CreateCourseDto): Promise<CourseResponseDto> {
    const existingCourse = await this.courseRepository.findOne({
      where: { title: createCourseDto.title },
    });

    if (existingCourse) {
      throw new BadRequestException('Course with this title already exists');
    }

    const course = this.courseRepository.create(createCourseDto);
    const savedCourse = await this.courseRepository.save(course);

    return this.mapToCourseResponse(savedCourse);
  }

  async findAll(): Promise<CourseResponseDto[]> {
    const courses = await this.courseRepository.find();
    return courses.map((course) => this.mapToCourseResponse(course));
  }

  async findById(id: number): Promise<CourseResponseDto> {
    const course = await this.courseRepository.findOne({ where: { id } });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return this.mapToCourseResponse(course);
  }

  async update(id: number, updateCourseDto: UpdateCourseDto): Promise<CourseResponseDto> {
    const course = await this.courseRepository.findOne({ where: { id } });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    Object.assign(course, updateCourseDto);
    const updatedCourse = await this.courseRepository.save(course);

    return this.mapToCourseResponse(updatedCourse);
  }

  async delete(id: number): Promise<void> {
    const course = await this.courseRepository.findOne({ where: { id } });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    await this.courseRepository.remove(course);
  }

  async checkCapacity(courseId: number): Promise<{ hasCapacity: boolean; enrolled: number; max: number }> {
    const course = await this.courseRepository.findOne({ where: { id: courseId } });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const enrollmentCount = await this.courseRepository.query(
      'SELECT COUNT(*) as count FROM enrollments WHERE course_id = ?',
      [courseId],
    );

    const enrolled = enrollmentCount[0].count;
    const hasCapacity = enrolled < course.max_capacity;

    return { hasCapacity, enrolled, max: course.max_capacity };
  }

  private mapToCourseResponse(course: Course): CourseResponseDto {
    return {
      id: course.id,
      title: course.title,
      description: course.description,
      max_capacity: course.max_capacity,
      createdAt: course.createdAt,
    };
  }
}
