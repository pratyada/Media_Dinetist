import { IsString } from 'class-validator';

export class GetStateListDto {
  @IsString()
  countryCode: string;
}
