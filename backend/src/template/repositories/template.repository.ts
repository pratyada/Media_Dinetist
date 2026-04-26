import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import BaseRepository from 'src/utils/base.repository';
import { Template, TemplateDocument } from '../schemas/template.schema';

export class TemplateRepository extends BaseRepository<TemplateDocument> {
  constructor(
    @InjectModel(Template.name) templateModel: Model<TemplateDocument>,
  ) {
    super(templateModel);
  }
}
