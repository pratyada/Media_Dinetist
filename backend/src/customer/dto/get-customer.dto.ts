import { IsMongoId } from 'class-validator';

export class GetCustomerDto {
  @IsMongoId()
  id: string;
}
