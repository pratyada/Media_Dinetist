import { Transform } from 'class-transformer';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class ListUsersWithPaginationDto {
  @IsOptional()
  @Transform((props) => +props.value)
  @IsNumber()
  page: number;

  @IsOptional()
  @Transform((props) => +props.value)
  @IsNumber()
  limit: number;
}
