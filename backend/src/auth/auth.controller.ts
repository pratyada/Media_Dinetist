import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { IRequestWithUser } from 'src/utils/types';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getUserDetails(@Req() req: IRequestWithUser) {
    const serviceResponse = await this.authService.getUserDetails({
      data: {
        id: req.user._id.toString(),
      },
    });

    return {
      data: serviceResponse,
      message: 'User details',
    };
  }

  @Post('login')
  async login(@Body() data: LoginDto) {
    return await this.authService.loginUser({ data });
  }

  @Post('password/forgot')
  async forgotPassword(@Body() data: ForgotPasswordDto) {
    return await this.authService.forgotPassword({ data });
  }

  @Post('password/reset')
  async resetPassword(@Body() data: ResetPasswordDto) {
    return await this.authService.resetPassword({ data });
  }
}
