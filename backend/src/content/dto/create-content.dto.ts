import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsBoolean,
  IsDate,
} from 'class-validator';
import dayjs from 'dayjs';
import { ContentMediaType, ContentStatus } from '../schemas/content.schema';

export class CreateContentDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  caption?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hashtags?: string[];

  @IsOptional()
  @IsEnum(ContentMediaType)
  mediaType?: ContentMediaType;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaAssets?: string[];

  @IsOptional()
  @IsString()
  socialAccountId?: string;

  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;

  @IsOptional()
  @Transform(({ value }) => (value ? dayjs(value).toDate() : undefined))
  @IsDate()
  scheduledAt?: Date;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsBoolean()
  aiGenerated?: boolean;

  @IsOptional()
  @IsString()
  aiPrompt?: string;
}

export class UpdateContentDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  caption?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hashtags?: string[];

  @IsOptional()
  @IsEnum(ContentMediaType)
  mediaType?: ContentMediaType;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mediaAssets?: string[];

  @IsOptional()
  @IsString()
  socialAccountId?: string;

  @IsOptional()
  @Transform(({ value }) => (value ? dayjs(value).toDate() : undefined))
  @IsDate()
  scheduledAt?: Date;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateContentStatusDto {
  @IsEnum(ContentStatus)
  status: ContentStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class GenerateCaptionDto {
  @IsString()
  topic: string;

  @IsOptional()
  @IsString()
  socialAccountId?: string;

  @IsOptional()
  @IsString()
  tone?: string;

  @IsOptional()
  @IsString()
  postType?: string;

  @IsOptional()
  @IsString()
  targetAudience?: string;

  @IsOptional()
  @IsString()
  additionalContext?: string;
}
