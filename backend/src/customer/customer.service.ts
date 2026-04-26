import {
  HttpException,
  HttpStatus,
  Injectable,
  UseGuards,
} from '@nestjs/common';
import { CustomerRepository } from './repositories/customer.repository';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { FilterQuery, Types } from 'mongoose';
import { Customer, CustomerDocument } from './schemas/customer.schema';
import { ObjectId } from 'mongodb';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { ListCustomersDto } from './dto/list-customers.dto';
import { LIST_CUSTOMER_DEFAULT_SIZE } from './customer.constants';
import { generatePaginationFilters, getPaginatedData } from 'src/utils/helper';
import { ListCustomersWithPaginationDto } from './dto/list-customers-with-pagination.dto';
import { IFindAllEntity, IFindOneEntity, IUpdateEntity } from 'src/utils/types';

@Injectable()
export class CustomerService {
  constructor(private customerRepository: CustomerRepository) {}

  async createCustomer({
    createCustomerDto,
    propertyId,
    userId,
  }: {
    createCustomerDto: CreateCustomerDto;
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
  }) {
    const doesCustomerExists = await this.customerRepository.findOne({
      filter: {
        email: createCustomerDto.email,
      },
    });

    if (doesCustomerExists) {
      throw new HttpException(
        'Duplicate customer not allowed',
        HttpStatus.BAD_REQUEST,
      );
    }

    return await this.customerRepository.create({
      ...createCustomerDto,
      propertyId,
      createdBy: userId,
      modifiedBy: userId,
    });
  }

  async listCustomer({
    query,
    propertyId,
  }: {
    query: ListCustomersDto;
    propertyId: Types.ObjectId;
  }) {
    const filter: FilterQuery<Customer> = {
      $or: [
        {
          propertyId: null,
        },
        {
          propertyId,
        },
      ],
    };

    if (query.search) {
      filter.$or = [
        {
          name: {
            $regex: query.search,
            $options: 'i',
          },
        },
        {
          phoneNo: {
            $regex: query.search,
            $options: 'i',
          },
        },
        {
          email: {
            $regex: query.search,
            $options: 'i',
          },
        },
      ];
    }

    return await this.customerRepository.findAll({
      filter,
    });
  }

  async getCustomerDetails({
    customerId,
    propertyId,
  }: {
    customerId: string;
    propertyId: Types.ObjectId;
  }) {
    const _id = new ObjectId(customerId);

    return await this.customerRepository.findOne({
      filter: { _id, propertyId },
    });
  }

  async updateCustomer({
    updateCustomerDto,
    customerId,
    propertyId,
    userId,
  }: {
    updateCustomerDto: UpdateCustomerDto;
    customerId: string;
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
  }) {
    const _id = new ObjectId(customerId);

    const doesCustomerExists = await this.customerRepository.findOne({
      filter: { _id, propertyId },
    });

    if (!doesCustomerExists) {
      throw new HttpException('Customer not found', HttpStatus.NOT_FOUND);
    }

    await this.customerRepository.update({
      filter: { _id },
      update: {
        $set: { ...updateCustomerDto, propertyId, modifiedBy: userId },
      },
    });
  }

  async deleteCustomer({
    customerId,
    propertyId,
  }: {
    customerId: string;
    propertyId: Types.ObjectId;
  }) {
    const _id = new ObjectId(customerId);

    const doesCustomerExists = await this.customerRepository.findOne({
      filter: { _id, propertyId },
    });

    if (!doesCustomerExists) {
      throw new HttpException('Customer not found', HttpStatus.NOT_FOUND);
    }

    await this.customerRepository.remove({
      filter: { _id, propertyId },
    });
  }

  async listCustomerWithPagination({
    params,
    propertyId,
  }: {
    params: ListCustomersWithPaginationDto;
    propertyId: Types.ObjectId;
  }) {
    const { limit, page, skip } = generatePaginationFilters({
      filters: { limit: params.limit, page: params.page },
      defaultLimit: LIST_CUSTOMER_DEFAULT_SIZE,
    });

    const filter: FilterQuery<Customer> = {
      $or: [
        {
          propertyId: null,
        },
        {
          propertyId,
        },
      ],
    };

    if (params.search) {
      filter.$or = [
        {
          name: {
            $regex: params.search,
            $options: 'i',
          },
        },
        {
          phoneNo: {
            $regex: params.search,
            $options: 'i',
          },
        },
        {
          email: {
            $regex: params.search,
            $options: 'i',
          },
        },
      ];
    }

    if (params.category) {
      filter.category = params.category;
    }

    const data = await this.customerRepository.findAll({
      filter,
      limit,
      skip,
    });

    const count = await this.customerRepository.count({ filter });

    return getPaginatedData({
      result: {
        count: count || 0,
        data,
      },
      settings: {
        limit,
        page,
        skip,
      },
    });
  }

  async findMany(data: IFindAllEntity<CustomerDocument>) {
    return await this.customerRepository.findAll(data);
  }

  async findOne(data: IFindOneEntity<CustomerDocument>) {
    return await this.customerRepository.findOne(data);
  }

  async create(data: Partial<CustomerDocument>) {
    return await this.customerRepository.create(data);
  }

  async update(options: IUpdateEntity<CustomerDocument>) {
    return await this.customerRepository.update(options);
  }

  async getContactCategoryList({ propertyId }: { propertyId: Types.ObjectId }) {
    const filter: FilterQuery<CustomerDocument> = {};
    const contactCategory = await this.customerRepository.aggregate<{
      name: string;
    }>({
      pipeline: [
        {
          $match: {
            deletedAt: null,
            unsubscribeDate: null,
            $or: [
              {
                propertyId: null,
              },
              {
                propertyId,
              },
            ],
          },
        },
        {
          $project: {
            category: 1,
            _id: 0,
          },
        },
        {
          $unwind: '$category',
        },
        {
          $group: {
            _id: '$category',
          },
        },
        {
          $sort: {
            _id: 1,
          },
        },
        {
          $project: {
            name: '$_id',
            _id: 0,
          },
        },
      ],
    });

    return contactCategory.map((category) => category.name);
  }
}
