import { IsString } from 'class-validator';

export class ListDropdownDto {
  @IsString()
  type: string;
}
