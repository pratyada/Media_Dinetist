import { IsNumber, IsOptional, IsString } from 'class-validator';

export class SendTemplateDto {
  @IsNumber({}, { message: 'Invalid recipient count' })
  count: number;

  @IsOptional()
  @IsString({ each: true, message: 'Invalid category' })
  category?: string[];
}
