import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum ImageQuality {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export enum ImageSize {
  SQUARE = '1024x1024',
  PORTRAIT = '1024x1536',
  LANDSCAPE = '1536x1024',
}

export class GenerateImageDto {
  @IsString()
  prompt: string;

  @IsOptional()
  @IsEnum(ImageQuality)
  quality?: ImageQuality;

  @IsOptional()
  @IsEnum(ImageSize)
  size?: ImageSize;

  @IsOptional()
  @IsString()
  contentId?: string;

  @IsOptional()
  @IsString()
  category?: string;
}
