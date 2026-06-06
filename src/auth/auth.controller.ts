import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtPayload } from './dto/jwt.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('token')
  async generateToken(@Body() payload: JwtPayload & { id?: number; password?: string }) {
    if (payload.email && payload.password) {
      const user = await this.authService.validateUser(payload.email, payload.password);

      return this.authService.login(user);
    }

    const userId = payload.sub ?? payload.id;

    if (userId === undefined || userId === null || !payload.email) {
      throw new BadRequestException('Either email/password or id/sub with email must be provided');
    }

    return {
      token: this.authService.generateToken(userId, payload.email),
    };
  }
}
