import { IsString } from 'class-validator';

export class ForgotPasswordDto {
  @IsString()
  slug: string;

  @IsString()
  username: string;
}
