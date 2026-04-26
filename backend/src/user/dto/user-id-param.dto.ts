import { Transform } from 'class-transformer';
import { IsMongoId } from 'class-validator';
import { Types } from 'mongoose';
import { ObjectId } from 'mongodb';
import { HttpException, HttpStatus } from '@nestjs/common';

export class UserIdParamDto {
  @Transform(({ value }: { value: string }) => {
    try {
      return new ObjectId(value);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  })
  id: Types.ObjectId;
}
