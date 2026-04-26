import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import {
  ContentFormat,
  ContentPlatform,
  ContentPriority,
  PipelineStage,
} from '../schemas/content.schema';

export class ListPipelineDto {
  @IsOptional()
  @IsEnum(ContentFormat)
  format?: ContentFormat;

  @IsOptional()
  @IsEnum(ContentPlatform)
  platform?: ContentPlatform;

  @IsOptional()
  @IsEnum(PipelineStage)
  pipelineStage?: PipelineStage;

  @IsOptional()
  @IsString()
  assignedTo?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  start?: string;

  @IsOptional()
  @IsString()
  end?: string;
}

export class MoveContentDto {
  @IsEnum(PipelineStage)
  pipelineStage: PipelineStage;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => parseInt(value))
  position?: number;
}

export class BrainDumpDto {
  @IsString()
  brief: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsEnum(ContentFormat)
  format?: ContentFormat;

  @IsOptional()
  @IsEnum(ContentPlatform)
  platform?: ContentPlatform;

  @IsOptional()
  @IsEnum(ContentPriority)
  priority?: ContentPriority;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  assignedTo?: string;
}
