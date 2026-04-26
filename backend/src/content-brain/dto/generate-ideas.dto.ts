import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ContentFormat, ContentPlatform } from 'src/content/schemas/content.schema';

export class GenerateIdeasDto {
  @IsOptional()
  @IsString()
  socialAccountId?: string;

  @IsOptional()
  @IsString()
  context?: string;

  @IsOptional()
  @IsEnum(ContentPlatform)
  platform?: ContentPlatform;

  @IsOptional()
  @IsEnum(ContentFormat)
  preferredFormat?: ContentFormat;
}

export class AutoDraftDto {
  @IsString()
  ideaId: string;

  @IsOptional()
  @IsString()
  socialAccountId?: string;

  @IsOptional()
  @IsString()
  additionalContext?: string;
}

export class ProcessBrainDumpDto {
  @IsString()
  text: string;

  @IsOptional()
  @IsString()
  socialAccountId?: string;
}
