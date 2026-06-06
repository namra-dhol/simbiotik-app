import { Injectable, BadRequestException, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Admin } from './entities/admin.entity';
import { AdminLoginDto, CreateAdminDto, AdminResponseDto } from './dto/admin.dto';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    private readonly authService: AuthService,
  ) {}

  async login(loginDto: AdminLoginDto): Promise<{ admin: AdminResponseDto; token: string; access_token: string }> {
    const user = await this.authService.validateUser(loginDto.email, loginDto.password);
    const { access_token } = await this.authService.login(user);

    const admin = await this.adminRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!admin) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      admin: this.mapToAdminResponse(admin),
      token: access_token,
      access_token,
    };
  }

  async create(createAdminDto: CreateAdminDto): Promise<AdminResponseDto> {
    const existingAdmin = await this.adminRepository.findOne({
      where: { email: createAdminDto.email },
    });

    if (existingAdmin) {
      throw new BadRequestException('Admin with this email already exists');
    }

    // In production, use bcrypt to hash the password
    const hashedPassword = createAdminDto.password; // Simplified for demo

    const admin = this.adminRepository.create({
      ...createAdminDto,
      password: hashedPassword,
    });

    const savedAdmin = await this.adminRepository.save(admin);
    return this.mapToAdminResponse(savedAdmin);
  }

  async findAll(): Promise<AdminResponseDto[]> {
    const admins = await this.adminRepository.find();
    return admins.map((admin) => this.mapToAdminResponse(admin));
  }

  async findById(id: number): Promise<AdminResponseDto> {
    const admin = await this.adminRepository.findOne({ where: { id } });

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    return this.mapToAdminResponse(admin);
  }

  async update(id: number, updateData: Partial<CreateAdminDto>): Promise<AdminResponseDto> {
    const admin = await this.adminRepository.findOne({ where: { id } });

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    Object.assign(admin, updateData);
    const updatedAdmin = await this.adminRepository.save(admin);

    return this.mapToAdminResponse(updatedAdmin);
  }

  async delete(id: number): Promise<void> {
    const admin = await this.adminRepository.findOne({ where: { id } });

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    await this.adminRepository.remove(admin);
  }

  private mapToAdminResponse(admin: Admin): AdminResponseDto {
    return {
      id: admin.id,
      email: admin.email,
      createdAt: admin.createdAt,
    };
  }
}
