import { IsString } from 'class-validator';

export class CreateTemplateDto {
  @IsString({ message: 'Template name is required' })
  name: string;

  @IsString({ message: 'Subject is required' })
  subject: string;

  @IsString({ message: 'Template content is required' })
  html: string;
}
