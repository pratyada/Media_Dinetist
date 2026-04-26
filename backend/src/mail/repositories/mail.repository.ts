import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import BaseRepository from 'src/utils/base.repository';
import { Mail, MailDocument } from '../schemas/mail.schema';

export class MailRepository extends BaseRepository<MailDocument> {
  constructor(@InjectModel(Mail.name) mailModel: Model<MailDocument>) {
    super(mailModel);
  }
}
