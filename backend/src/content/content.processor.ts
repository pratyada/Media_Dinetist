import {
  OnQueueCompleted,
  OnQueueFailed,
  Process,
  Processor,
} from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { QUEUES } from 'src/utils/constants';
import { ContentRepository } from './repositories/content.repository';
import { ContentStatus } from './schemas/content.schema';
import { InstagramApiService } from 'src/social-account/instagram-api.service';
import { AssetRepository } from 'src/asset/repositories/asset.repository';

export interface IPublishContentJob {
  contentId: string;
  propertyId: string;
}

@Processor(QUEUES.CONTENT_PUBLISH)
export class ContentPublishConsumer {
  private readonly logger = new Logger(ContentPublishConsumer.name);

  constructor(
    private readonly contentRepository: ContentRepository,
    private readonly instagramApiService: InstagramApiService,
    private readonly assetRepository: AssetRepository,
  ) {}

  @Process()
  async publishContent(job: Job<IPublishContentJob>) {
    const { contentId } = job.data;
    this.logger.log(`Publishing content ${contentId}`);

    // Load the content record
    const content = await this.contentRepository.findOne({
      filter: { _id: contentId },
    });

    if (!content) {
      throw new Error(`Content ${contentId} not found`);
    }

    if (!content.socialAccountId) {
      throw new Error(`Content ${contentId} has no social account assigned`);
    }

    if (content.status === ContentStatus.PUBLISHED) {
      this.logger.warn(`Content ${contentId} is already published, skipping`);
      return { skipped: true };
    }

    // Mark as publishing
    await this.contentRepository.update({
      filter: { _id: contentId },
      update: { $set: { status: ContentStatus.PUBLISHING } },
    });

    // Build caption with hashtags
    const hashtags = content.hashtags?.length
      ? '\n\n' + content.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')
      : '';
    const fullCaption = (content.caption ?? '') + hashtags;

    // Load media assets and get pre-signed URLs
    const assets = await this.assetRepository.findAll({
      filter: { _id: { $in: content.mediaAssets } },
    });

    if (!assets.length) {
      throw new Error(`Content ${contentId} has no media assets`);
    }

    // Reject document type assets — only images and videos can be posted
    const unsupported = assets.filter((a) => a.type === 'document');
    if (unsupported.length) {
      throw new Error(`Cannot publish document assets: ${unsupported.map((a) => a.name).join(', ')}`);
    }

    // Carousel requires 2-10 items
    if (content.mediaType === 'carousel' && (assets.length < 2 || assets.length > 10)) {
      throw new Error(`Carousel requires 2-10 media items, got ${assets.length}`);
    }

    const mediaUrls = await Promise.all(
      assets.map(async (asset) => ({
        url: await this.instagramApiService.getMediaUrl(asset.s3Key),
        type: (asset.type === 'video' ? 'video' : 'image') as 'image' | 'video',
      })),
    );

    // Publish based on media type
    let result: { igMediaId: string };

    switch (content.mediaType) {
      case 'carousel':
        result = await this.instagramApiService.publishCarousel({
          accountId: content.socialAccountId.toString(),
          mediaUrls,
          caption: fullCaption,
        });
        break;

      case 'reel':
        result = await this.instagramApiService.publishReel({
          accountId: content.socialAccountId.toString(),
          videoUrl: mediaUrls[0].url,
          caption: fullCaption,
        });
        break;

      case 'image':
      default:
        result = await this.instagramApiService.publishImage({
          accountId: content.socialAccountId.toString(),
          imageUrl: mediaUrls[0].url,
          caption: fullCaption,
        });
        break;
    }

    return result;
  }

  @OnQueueCompleted()
  async onComplete(job: Job<IPublishContentJob>, result: any) {
    if (result?.skipped) return;

    const { contentId } = job.data;
    this.logger.log(`Content ${contentId} published: ${result?.igMediaId}`);

    await this.contentRepository.update({
      filter: { _id: contentId },
      update: {
        $set: {
          status: ContentStatus.PUBLISHED,
          publishedAt: new Date(),
          igMediaId: result?.igMediaId,
          publishResult: result,
        },
      },
    });
  }

  @OnQueueFailed()
  async onError(job: Job<IPublishContentJob>, err: Error) {
    const { contentId } = job.data;
    this.logger.error(`Content ${contentId} publish failed: ${err.message}`);

    await this.contentRepository.update({
      filter: { _id: contentId },
      update: {
        $set: {
          status: ContentStatus.FAILED,
          publishResult: { error: err.message },
        },
      },
    });
  }
}
