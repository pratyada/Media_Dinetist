import { IsOptional, IsString } from 'class-validator';

export class ListDropdownQueryDto {
  @IsOptional()
  @IsString()
  category?: string;
}
