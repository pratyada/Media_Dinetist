import { IsString } from 'class-validator';

export class LoginDto {
  @IsString()
  slug: string;

  @IsString()
  username: string;

  @IsString()
  password: string;
}
