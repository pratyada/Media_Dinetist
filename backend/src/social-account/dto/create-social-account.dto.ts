import { IsEnum, IsOptional, IsString } from 'class-validator';
import { SocialPlatform } from '../schemas/social-account.schema';

export class CreateSocialAccountDto {
  @IsEnum(SocialPlatform)
  platform: SocialPlatform;

  @IsString()
  accountName: string;

  @IsString()
  accountId: string;

  @IsString()
  accessToken: string;

  @IsOptional()
  @IsString()
  pageId?: string;

  @IsOptional()
  @IsString()
  pageAccessToken?: string;
}

export class ConnectSocialAccountDto {
  @IsEnum(SocialPlatform)
  platform: SocialPlatform;
}

export class OAuthCallbackDto {
  @IsString()
  code: string;
}

export class UpdateSocialAccountBrandDto {
  @IsOptional()
  @IsString()
  label?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  tone?: string;

  @IsOptional()
  @IsString()
  theme?: string;

  @IsOptional()
  @IsString()
  contentTemplate?: string;

  @IsOptional()
  @IsString()
  targetAudience?: string;

  @IsOptional()
  @IsString({ each: true })
  defaultHashtags?: string[];

  @IsOptional()
  @IsString()
  brandVoice?: string;
}
