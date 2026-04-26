import { ISendMailOptions } from '@nestjs-modules/mailer';
import { InjectQueue } from '@nestjs/bull';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { compareSync } from 'bcryptjs';
import { Queue } from 'bull';
import { PropertyService } from 'src/property/property.service';
import { TokenService } from 'src/token/token.service';
import { TokenType } from 'src/token/token.type';
import { UserRepository } from 'src/user/repositories/user.repository';
import { QUEUES } from 'src/utils/constants';
import { getAuthResponse } from 'src/utils/helper';
import { ValidatedConfigService } from 'src/utils/types';
import { IGetUserDetails } from './auth.type';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private userRepository: UserRepository,
    private configService: ValidatedConfigService,
    private tokenService: TokenService,
    private propertyService: PropertyService,
    @InjectQueue(QUEUES.EMAIL) private emailQueue: Queue<ISendMailOptions>,
  ) {}
  async getUserDetails(params: { data: IGetUserDetails }) {
    const { data } = params;

    const user = await this.userRepository.findOne({
      filter: {
        _id: data.id,
      },
      populate: [
        {
          path: 'propertyId',
          select: ['name'],
        },
      ],
    });

    if (!user) {
      throw new HttpException('User not found', HttpStatus.BAD_REQUEST);
    }

    return user;
  }

  async loginUser(params: { data: LoginDto }) {
    const { data } = params;
    const doesPropertyExists = await this.propertyService.getPropertyDetails({
      filter: {
        slug: data.slug,
      },
    });

    if (!doesPropertyExists) {
      throw new HttpException('Property not found!', HttpStatus.BAD_REQUEST);
    }

    const user = await this.userRepository.findOne({
      filter: {
        propertyId: doesPropertyExists._id,
        $or: [
          {
            email: data.username,
          },
          {
            username: data.username,
          },
        ],
      },
      populate: [
        {
          path: 'propertyId',
          select: ['name'],
        },
      ],
    });

    if (!user) {
      throw new HttpException('Invalid Credentials', HttpStatus.BAD_REQUEST);
    }

    const doesPasswordMatch = compareSync(data.password, user.password);

    if (!doesPasswordMatch) {
      throw new HttpException('Invalid Credentials', HttpStatus.BAD_REQUEST);
    }

    return getAuthResponse({
      user,
      jwtSecret: this.configService.get('JWT_SECRET'),
    });
  }

  async forgotPassword(params: { data: ForgotPasswordDto }) {
    const { data } = params;

    const doesPropertyExists = await this.propertyService.getPropertyDetails({
      filter: {
        slug: data.slug,
      },
    });

    if (!doesPropertyExists) {
      throw new HttpException('Property not found!', HttpStatus.BAD_REQUEST);
    }

    const doesUserExists = await this.userRepository.findOne({
      filter: {
        propertyId: doesPropertyExists._id,
        $or: [
          {
            username: data.username,
          },
          {
            email: data.username,
          },
        ],
      },
    });

    if (!doesUserExists) {
      throw new HttpException('No user found', HttpStatus.NOT_FOUND);
    }

    const token = await this.tokenService.createToken({
      data: {
        id: doesUserExists._id,
      },
      type: TokenType.RESET_PASSWORD,
    });

    await this.emailQueue.add({
      to: doesUserExists.email,
      template: 'forgot-password',
      context: {
        APP_URL: this.configService.get('APP_URL'),
        TOKEN: token,
      },
    });

    return {
      message: 'Success',
    };
  }

  async resetPassword(params: { data: ResetPasswordDto }) {
    const doesTokenExists = await this.tokenService.getTokenDetails({
      token: params.data.token,
    });

    if (!doesTokenExists || doesTokenExists.type !== TokenType.RESET_PASSWORD) {
      throw new HttpException('Invalid Request', HttpStatus.NOT_ACCEPTABLE);
    }

    const doesUserExists = await this.userRepository.findOne({
      filter: {
        _id: doesTokenExists.data.id,
      },
    });

    if (!doesUserExists) {
      throw new HttpException('User not found', HttpStatus.EXPECTATION_FAILED);
    }

    doesUserExists.password = params.data.password;

    await doesUserExists.save();

    await this.tokenService.deleteToken(doesTokenExists.token);

    return {
      message: 'Success',
    };
  }
}
