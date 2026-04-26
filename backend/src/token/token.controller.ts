import {
  Controller,
  Post,
  Body,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { TokenService } from './token.service';
import { VerifyTokenDto } from './dto/verify.dto';

@Controller('token')
export class TokenController {
  constructor(private readonly tokenService: TokenService) {}

  @Post('verify')
  async verifyToken(@Body() data: VerifyTokenDto) {
    const tokenDetails = await this.tokenService.validateToken({
      token: data.token,
    });

    if (tokenDetails.type !== data.type) {
      throw new HttpException('Invalid token', HttpStatus.BAD_REQUEST);
    }

    return {
      message: 'Token verified',
    };
  }
}
