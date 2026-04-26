import { TokenType } from './token.type';

export const TokenExpiry: { [k in TokenType]: number } = {
  [TokenType.RESET_PASSWORD]: 15 * 60,
};
