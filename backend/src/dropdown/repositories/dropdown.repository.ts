import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import BaseRepository from 'src/utils/base.repository';

import { Dropdown, DropdownDocument } from '../schema/dropdown.schema';

export class DropdownRepository extends BaseRepository<DropdownDocument> {
  constructor(
    @InjectModel(Dropdown.name) dropdownModel: Model<DropdownDocument>,
  ) {
    super(dropdownModel);
  }
}
