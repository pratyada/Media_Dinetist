import { IsMongoId } from 'class-validator';

export class DeleteCustomerDto {
  @IsMongoId()
  id: string;
}
