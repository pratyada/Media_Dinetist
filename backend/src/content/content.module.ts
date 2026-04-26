import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Content, ContentSchema } from './schemas/content.schema';
import { ContentRepository } from './repositories/content.repository';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';
import { ContentAiService } from './helpers/content-ai.service';
import { ContentPublishConsumer } from './content.processor';
import { PropertyModule } from 'src/property/property.module';
import { SocialAccountModule } from 'src/social-account/social-account.module';
import { AssetModule } from 'src/asset/asset.module';
import { QueueModules } from 'src/utils/constants';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Content.name, schema: ContentSchema },
    ]),
    PropertyModule,
    SocialAccountModule,
    AssetModule,
    QueueModules.CONTENT_PUBLISH,
  ],
  controllers: [ContentController],
  providers: [ContentService, ContentRepository, ContentAiService, ContentPublishConsumer],
  exports: [ContentService, ContentRepository],
})
export class ContentModule {}
