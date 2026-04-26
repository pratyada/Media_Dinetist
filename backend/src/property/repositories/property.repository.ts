import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import BaseRepository from 'src/utils/base.repository';

import { Property, PropertyDocument } from '../schemas/property.schema';

export class PropertyRepository extends BaseRepository<PropertyDocument> {
  constructor(
    @InjectModel(Property.name) propertyModel: Model<PropertyDocument>,
  ) {
    super(propertyModel);
  }
}
