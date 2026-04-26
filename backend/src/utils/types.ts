import { HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import * as mongodb from 'mongodb';
import {
  FilterQuery,
  MongooseQueryOptions,
  PipelineStage,
  PopulateOptions,
  ProjectionType,
  QueryOptions,
  SaveOptions,
  SortOrder,
  UpdateQuery,
  UpdateWithAggregationPipeline,
} from 'mongoose';
import { UserDocument } from 'src/user/schemas/user.schema';

export class ValidatedConfigService extends ConfigService<
  Record<string, unknown>,
  true
> {}

export interface IValidationFunction {
  throwException?: boolean;
}

export interface PaginationFilter {
  page?: number;
  limit?: number;
}

export interface IGeneratePaginationFilter {
  filters?: PaginationFilter;
  defaultLimit: number;
}

export interface IGetPaginationData<T> {
  result: {
    data: T;
    count: number;
  };
  settings: {
    page: number;
    limit: number;
    skip: number;
  };
}

export interface ISuccessResponse<T> {
  data?: T;
  message: string;
  statusCode?: HttpStatus;
}

export interface IFindOneEntity<T> {
  filter?: FilterQuery<T>;
  projection?: ProjectionType<T> | null;
  options?: QueryOptions<T> | null;
  populate?: PopulateOptions[] | PopulateOptions;
}

export interface IUpdateEntity<T> {
  filter?: FilterQuery<T>;
  update?: UpdateQuery<T> | UpdateWithAggregationPipeline;
  options?: (mongodb.UpdateOptions & Omit<MongooseQueryOptions, 'lean'>) | null;
}

export interface IFindAllEntity<T> {
  filter: FilterQuery<T>;
  projection?: ProjectionType<T>;
  options?: QueryOptions<T>;
  populate?: PopulateOptions | PopulateOptions[];
  limit?: number;
  skip?: number;
  distinct?: Array<keyof T>;
  sort?:
    | string
    | { [key: string]: SortOrder | { $meta: 'textScore' } }
    | [string, SortOrder][]
    | undefined
    | null;
}

export interface ICountEntity<T> {
  filter: FilterQuery<T>;
  options?:
    | (mongodb.CountOptions & Omit<MongooseQueryOptions, 'lean' | 'timestamps'>)
    | null;
}

export interface IRemoveEntity<T> {
  filter: FilterQuery<T>;
  options?:
    | (mongodb.DeleteOptions &
        Omit<MongooseQueryOptions, 'lean' | 'timestamps'>)
    | null;
}

export interface ISoftDeleteEntity<T> {
  filter: FilterQuery<T>;
  options?: SaveOptions;
}

export interface IAggregateEntity {
  pipeline: PipelineStage[];
  options?: mongodb.AggregateOptions;
}

export interface IRequestWithUser extends Request {
  user: UserDocument;
}

export enum Plan {
  EP = 'ep',
  CP = 'cp',
  MAP = 'map',
  AP = 'ap',
  EVENT = 'event',
}

export enum BookingStatus {
  BLOCKED = 'blocked',
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  PAYMENT_PENDING = 'payment-pending',
}
