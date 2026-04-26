import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { S3Module } from 'src/utils/s3/s3.module';
import { Asset, AssetSchema } from './schemas/asset.schema';
import { AssetRepository } from './repositories/asset.repository';
import { AssetService } from './asset.service';
import { AssetController } from './asset.controller';

@Module({
  imports: [
    S3Module,
    MongooseModule.forFeature([
      { name: Asset.name, schema: AssetSchema },
    ]),
  ],
  controllers: [AssetController],
  providers: [AssetService, AssetRepository],
  exports: [AssetService, AssetRepository],
})
export class AssetModule {}
