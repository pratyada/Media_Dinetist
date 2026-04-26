import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  ICreateToken,
  IGetTokenDetails,
  IValidateToken,
  TokenType,
} from './token.type';
import dayjs from 'dayjs';
import { TokenExpiry } from './token.constants';
import { TokenRepository } from './repositories/token.repository';

@Injectable()
export class TokenService {
  constructor(private tokenRepository: TokenRepository) {}

  async validateToken(params: IValidateToken) {
    const { token } = params;

    const doesTokenExist = await this.tokenRepository.findOne({
      filter: {
        token,
      },
    });

    if (!doesTokenExist) {
      throw new HttpException('Token does not exist', HttpStatus.BAD_REQUEST);
    }

    if (
      doesTokenExist.expiry &&
      dayjs().isAfter(dayjs(doesTokenExist.expiry))
    ) {
      throw new HttpException('Token expired', HttpStatus.BAD_REQUEST);
    }

    return doesTokenExist;
  }

  async getTokenDetails(params: IGetTokenDetails) {
    const { token } = params;
    return await this.validateToken({ token });
  }

  async createToken(data: ICreateToken) {
    switch (data.type) {
      case TokenType.RESET_PASSWORD:
        data.expiry = dayjs()
          .add(TokenExpiry[TokenType.RESET_PASSWORD], 'seconds')
          .toDate();
        break;
      default:
        break;
    }

    const tokenDetails = await this.tokenRepository.create({
      ...data,
    });

    return tokenDetails.token;
  }

  async deleteToken(token: string) {
    await this.tokenRepository.remove({
      filter: {
        token,
      },
    });
  }
}
