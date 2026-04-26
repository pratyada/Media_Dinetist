import { Transform } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class ListCustomersWithPaginationDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @Transform((props) => +props.value)
  @IsNumber()
  page: number;

  @IsOptional()
  @Transform((props) => +props.value)
  @IsNumber()
  limit: number;
}
