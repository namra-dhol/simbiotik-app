import { Controller, Post, Get, Put, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { EnrollmentService } from './enrollment.service';
import { EnrollStudentDto, UpdateEnrollmentDto, EnrollmentResponseDto } from './dto/enrollment.dto';

@Controller('enrollments')
export class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  @Post('enroll')
  async enrollStudent(@Body() enrollDto: EnrollStudentDto): Promise<EnrollmentResponseDto> {
    return this.enrollmentService.enrollStudent(enrollDto);
  }

  @Get()
  async findAll(): Promise<EnrollmentResponseDto[]> {
    return this.enrollmentService.findAll();
  }

  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number): Promise<EnrollmentResponseDto> {
    return this.enrollmentService.findById(id);
  }

  @Get('student/:studentId')
  async findByStudent(@Param('studentId', ParseIntPipe) studentId: number): Promise<EnrollmentResponseDto[]> {
    return this.enrollmentService.findByStudent(studentId);
  }

  @Get('course/:courseId')
  async findByCourse(@Param('courseId', ParseIntPipe) courseId: number): Promise<EnrollmentResponseDto[]> {
    return this.enrollmentService.findByCourse(courseId);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEnrollmentDto: UpdateEnrollmentDto,
  ): Promise<EnrollmentResponseDto> {
    return this.enrollmentService.update(id, updateEnrollmentDto);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    await this.enrollmentService.delete(id);
    return { message: 'Enrollment deleted successfully' };
  }
}
