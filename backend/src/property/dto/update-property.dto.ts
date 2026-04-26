import {
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdatePropertyDto {
  @IsOptional()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  countryCode: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(10)
  phone: string;

  @IsOptional()
  @IsString()
  country: string;

  @IsOptional()
  @IsString()
  state: string;

  @IsOptional()
  @IsString()
  city: string;

  @IsOptional()
  @IsString()
  latitude: string;

  @IsOptional()
  @IsString()
  longitude: string;

  @IsOptional()
  @IsString()
  address: string;

  @IsOptional()
  @IsString({ each: true })
  marketingEmails?: string[];

  @IsOptional()
  @IsString()
  bankAccountName: string;

  @IsOptional()
  @IsNumber()
  bankAccountNo: string;

  @IsOptional()
  @IsString()
  bankAccountIfsc: string;

  @IsOptional()
  @IsString()
  bankAccountType: string;

  @IsOptional()
  @IsString()
  accountPan: string;

  @IsOptional()
  @IsString()
  gstin: string;
}
