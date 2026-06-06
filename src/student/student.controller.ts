import { Controller, Post, Get, Put, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { StudentService } from './student.service';
import { RegisterStudentDto, UpdateStudentDto, StudentResponseDto } from './dto/student.dto';

@Controller('students')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post('register')
  async register(@Body() registerStudentDto: RegisterStudentDto): Promise<StudentResponseDto> {
    return this.studentService.register(registerStudentDto);
  }

  @Get()
  async findAll(): Promise<StudentResponseDto[]> {
    return this.studentService.findAll();
  }

  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number): Promise<StudentResponseDto> {
    return this.studentService.findById(id);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStudentDto: UpdateStudentDto,
  ): Promise<StudentResponseDto> {
    return this.studentService.update(id, updateStudentDto);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    await this.studentService.delete(id);
    return { message: 'Student deleted successfully' };
  }
}
