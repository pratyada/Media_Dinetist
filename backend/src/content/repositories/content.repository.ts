import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import BaseRepository from 'src/utils/base.repository';
import { Content, ContentDocument } from '../schemas/content.schema';

export class ContentRepository extends BaseRepository<ContentDocument> {
  constructor(
    @InjectModel(Content.name) model: Model<ContentDocument>,
  ) {
    super(model);
  }
}
