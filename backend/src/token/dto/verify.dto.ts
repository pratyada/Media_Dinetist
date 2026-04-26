import { IsEnum, IsNotEmpty } from 'class-validator';
import { TokenType } from '../token.type';

export class VerifyTokenDto {
  @IsNotEmpty()
  token: string;

  @IsEnum(TokenType, {
    message: () => 'Invalid token type',
  })
  type: TokenType;
}
