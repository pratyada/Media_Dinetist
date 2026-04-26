import { IsString } from 'class-validator';

export class ImportContactDto {
  @IsString()
  path: string;
}
