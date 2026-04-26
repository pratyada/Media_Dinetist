import { IsString } from 'class-validator';

export class GetCityListDto {
  @IsString()
  countryCode: string;

  @IsString()
  stateCode: string;
}
