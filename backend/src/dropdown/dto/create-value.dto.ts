import { HttpException, HttpStatus } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';
import { ObjectId } from 'mongodb';
import { Types } from 'mongoose';

export class CreateValueDto {
  @IsString()
  @Transform(({ value }) => value.trim())
  name: string;

  @IsString()
  @Transform(({ value }) => value.trim())
  type: string;

  @IsOptional()
  @Transform(({ value }: { value: string }) => {
    try {
      return new ObjectId(value);
    } catch (error) {
      throw new HttpException('Invalid Id', HttpStatus.BAD_REQUEST);
    }
  })
  parentType?: Types.ObjectId;
}
