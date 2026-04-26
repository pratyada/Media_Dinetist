import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import BaseRepository from 'src/utils/base.repository';
import {
  CustomerImport,
  CustomerImportDocument,
} from '../schemas/customer-import.schema';

export class CustomerImportRepository extends BaseRepository<CustomerImportDocument> {
  constructor(
    @InjectModel(CustomerImport.name)
    customerModel: Model<CustomerImportDocument>,
  ) {
    super(customerModel);
  }
}
