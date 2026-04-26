import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import BaseRepository from 'src/utils/base.repository';
import { SocialAccount, SocialAccountDocument } from '../schemas/social-account.schema';

export class SocialAccountRepository extends BaseRepository<SocialAccountDocument> {
  constructor(
    @InjectModel(SocialAccount.name) model: Model<SocialAccountDocument>,
  ) {
    super(model);
  }
}
