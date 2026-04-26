import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import BaseRepository from 'src/utils/base.repository';
import { Asset, AssetDocument } from '../schemas/asset.schema';

export class AssetRepository extends BaseRepository<AssetDocument> {
  constructor(
    @InjectModel(Asset.name) model: Model<AssetDocument>,
  ) {
    super(model);
  }
}
