import { Model } from 'mongoose';
import {
  IAggregateEntity,
  ICountEntity,
  IFindAllEntity,
  IFindOneEntity,
  IRemoveEntity,
  IUpdateEntity,
} from './types';

export default class BaseRepository<T> {
  private readonly model: Model<T>;
  constructor(model: Model<T>) {
    this.model = model;
  }

  getModel() {
    return this.model;
  }

  async create(data: Partial<T>) {
    return await this.model.create(data);
  }

  async findOne(params: IFindOneEntity<T>) {
    const { filter, projection, options, populate } = params;

    return await this.model
      .findOne(filter, projection, options)
      .populate(populate || [])
      .exec();
  }

  async update(params: IUpdateEntity<T>) {
    const { filter, update, options } = params;

    return await this.model.updateOne(filter, update, options).exec();
  }

  async updateMany(params: IUpdateEntity<T>) {
    const { filter, update, options } = params;

    return await this.model.updateMany(filter, update, options).exec();
  }

  async findAll(params: IFindAllEntity<T>) {
    const {
      filter,
      projection,
      options,
      skip,
      limit,
      populate,
      distinct,
      sort,
    } = params;
    let users = this.model
      .find(filter, projection, options)
      .populate(populate || [])
      .sort(sort);

    if (limit) {
      users = users.limit(limit);
    }

    if (skip) {
      users = users.skip(skip);
    }

    // if (distinct) {
    //   for (const field of distinct) {
    //     if (typeof field === 'string') {
    //       users = users.distinct(field);
    //     }
    //   }
    // }

    return await users.exec();
  }

  async count(params: ICountEntity<T>) {
    const { filter } = params;
    return await this.model.countDocuments(filter).exec();
  }

  async remove(params: IRemoveEntity<T>) {
    const { filter, options } = params;
    return await this.model.deleteOne(filter, options).exec();
  }

  async removeAll(params: IRemoveEntity<T>) {
    const { filter, options } = params;
    return await this.model.deleteMany(filter, options).exec();
  }

  async aggregate<T>(params: IAggregateEntity) {
    const { pipeline, options } = params;
    return await this.model.aggregate<T>(pipeline, options).exec();
  }
}
