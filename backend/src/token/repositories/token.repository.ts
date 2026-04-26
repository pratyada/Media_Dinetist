import BaseRepository from 'src/utils/base.repository';
import { Token, TokenDocument } from '../schemas/token.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

export class TokenRepository extends BaseRepository<TokenDocument> {
  constructor(@InjectModel(Token.name) tokenModel: Model<TokenDocument>) {
    super(tokenModel);
  }
}
