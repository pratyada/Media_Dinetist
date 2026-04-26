export enum TokenType {
  RESET_PASSWORD = 'reset-password',
}

export interface IValidateToken {
  token: string;
}

export interface IGetTokenDetails {
  token: string;
}

export interface ICreateToken {
  data: Record<string, any>;
  type: TokenType;
  expiry?: Date;
}
