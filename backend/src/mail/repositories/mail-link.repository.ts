import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import BaseRepository from 'src/utils/base.repository';
import { MailLink, MailLinkDocument } from '../schemas/mail-link.schema';

export class MailLinkRepository extends BaseRepository<MailLinkDocument> {
  constructor(
    @InjectModel(MailLink.name) mailLinkModel: Model<MailLinkDocument>,
  ) {
    super(mailLinkModel);
  }
}
