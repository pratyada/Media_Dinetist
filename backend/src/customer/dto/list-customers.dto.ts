import { IsString } from 'class-validator';

export class ListCustomersDto {
  @IsString()
  search: string;
}
