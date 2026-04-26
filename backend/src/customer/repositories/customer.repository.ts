import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import BaseRepository from 'src/utils/base.repository';

import { Customer, CustomerDocument } from '../schemas/customer.schema';

export class CustomerRepository extends BaseRepository<CustomerDocument> {
  constructor(
    @InjectModel(Customer.name) customerModel: Model<CustomerDocument>,
  ) {
    super(customerModel);
  }
}
