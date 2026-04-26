import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';
import mongoose from 'mongoose';
import { generateValidationMessage } from '../helper';

export function IsValidId(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: 'isValidId',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          return mongoose.isValidObjectId(value);
        },
        defaultMessage: (args) =>
          generateValidationMessage({
            args,
            message: 'Invalid ObjectId',
          }),
      },
    });
  };
}
