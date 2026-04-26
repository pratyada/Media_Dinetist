import { HttpException, HttpStatus } from '@nestjs/common';
import { sign } from 'jsonwebtoken';
import { IAuthResponse, IPayload } from 'src/auth/auth.type';
import { UserDocument } from 'src/user/schemas/user.schema';
import {
  IGeneratePaginationFilter,
  IGetPaginationData,
  ISuccessResponse,
} from './types';
import dayjs from 'dayjs';
import { ValidationArguments } from 'class-validator';

export const getAuthResponse = (params: {
  user: UserDocument;
  jwtSecret: string;
}): IAuthResponse => {
  const { user, jwtSecret } = params;
  const tokenPayload: IPayload = {
    id: user._id.toString(),
    email: user.email,
    username: user.username,
  };

  const token = sign(tokenPayload, jwtSecret, {
    expiresIn: '7d',
  });

  return {
    user,
    token,
  };
};

export const getPublicFieldsObject = <T>(arr: (keyof T)[]) => {
  return arr.reduce((prev, curr) => ({ ...prev, [curr]: 1 }), {});
};

export const getFieldsObject = <T>(arr: (keyof T)[]) => {
  return arr.reduce((prev, curr) => ({ ...prev, [curr]: 1 }), {});
};

export const csv2Json = (data: string, columns: string[]) => {
  const rows = data
    .split('\r\n')
    .slice(1)
    .map((row) => row.split(','));
  const header = data.split('\r\n')[0].split(',');

  const columnMappings = columns.map((column) => ({
    index: header.findIndex(
      (columnName) => columnName.toLowerCase() === column.toLowerCase(),
    ),
    name: column,
  }));

  // Checking if any column is missing
  const missingColumns = columnMappings
    .filter((mapping) => mapping.index === -1)
    .map((mapping) => mapping.name);
  if (missingColumns.length > 0) {
    throw new HttpException(
      `Column missing: ${missingColumns.join(', ')}`,
      HttpStatus.BAD_REQUEST,
    );
  }

  const result = rows
    .map((row) => ({
      ...columnMappings.reduce(
        (prev, curr) => ({ ...prev, [curr.name]: row[curr.index] }),
        {},
      ),
    }))
    .filter((item: Record<string, string>) =>
      columnMappings.map((mapping) => item[mapping.name]),
    );

  return result;
};

export const generatePaginationFilters = (
  params: IGeneratePaginationFilter,
) => {
  const { filters, defaultLimit } = params;

  const page = filters?.page || 1;
  const limit = filters?.limit || defaultLimit;
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

export const getPaginatedData = <T>(params: IGetPaginationData<T>) => {
  const { result, settings } = params;

  return {
    data: result.data,
    limit: settings.limit,
    lastPage: Math.ceil(result.count / settings.limit),
    curPage: settings.page,
    records: result.count,
  };
};

export const isSameOrAfter = (start: Date, end: Date) =>
  dayjs(start).isAfter(end) || dayjs(start).isSame(end);

export const isSameOrBefore = (start: Date, end: Date) =>
  dayjs(start).isBefore(end) || dayjs(start).isSame(end);

export const fileTypeFilter = (
  file: {
    /** Field name specified in the form */
    fieldname: string;
    /** Name of the file on the user's computer */
    originalname: string;
    /** Encoding type of the file */
    encoding: string;
    /** Mime type of the file */
    mimetype: string;
    /** Size of the file in bytes */
    size: number;
    /** The folder to which the file has been saved (DiskStorage) */
    destination: string;
    /** The name of the file within the destination (DiskStorage) */
    filename: string;
    /** Location of the uploaded file (DiskStorage) */
    path: string;
    /** A Buffer of the entire file (MemoryStorage) */
    buffer: Buffer;
  },
  type: string,
) => {
  return file.mimetype.includes(type);
};

export const generateValidationMessage = (params: {
  args?: ValidationArguments;
  message?: string;
}) => {
  const { args, message } = params;
  return `Invalid data${message ? ` (${message})` : ''} in field: ${
    args?.property ?? '-'
  }`;
};
