import { Module } from '@nestjs/common';
import { ContentBrainController } from './content-brain.controller';
import { ContentBrainService } from './content-brain.service';
import { IdeaGeneratorService } from './helpers/idea-generator.service';
import { AutoDrafterService } from './helpers/auto-drafter.service';
import { BrainDumpProcessorService } from './helpers/brain-dump-processor.service';
import { ContentModule } from 'src/content/content.module';
import { PropertyModule } from 'src/property/property.module';
import { SocialAccountModule } from 'src/social-account/social-account.module';

@Module({
  imports: [ContentModule, PropertyModule, SocialAccountModule],
  controllers: [ContentBrainController],
  providers: [
    ContentBrainService,
    IdeaGeneratorService,
    AutoDrafterService,
    BrainDumpProcessorService,
  ],
  exports: [ContentBrainService],
})
export class ContentBrainModule {}
