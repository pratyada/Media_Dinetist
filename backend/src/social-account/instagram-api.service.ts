import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { SocialAccountRepository } from './repositories/social-account.repository';
import { SocialAccountDocument, SocialAccountStatus } from './schemas/social-account.schema';
import { S3Service } from 'src/utils/s3/s3.service';

const IG_API_BASE = 'https://graph.facebook.com/v19.0';

interface IGContainerResponse {
  id: string;
  error?: { message: string; code: number };
}

interface IGPublishResponse {
  id: string;
  error?: { message: string; code: number };
}

@Injectable()
export class InstagramApiService {
  private readonly logger = new Logger(InstagramApiService.name);

  constructor(
    private readonly socialAccountRepository: SocialAccountRepository,
    private readonly s3Service: S3Service,
  ) {}

  /**
   * Get a valid access token for an account, throwing if expired/disconnected
   */
  private async getAccount(accountId: string): Promise<SocialAccountDocument> {
    const account = await this.socialAccountRepository.findOne({
      filter: { _id: accountId },
    });

    if (!account) {
      throw new HttpException('Social account not found', HttpStatus.NOT_FOUND);
    }

    if (account.status !== SocialAccountStatus.ACTIVE) {
      throw new HttpException(
        `Account @${account.accountName} is ${account.status}. Please reconnect.`,
        HttpStatus.BAD_REQUEST,
      );
    }

    return account;
  }

  /**
   * Get a publicly accessible URL for an S3 asset (pre-signed, 1-hour expiry)
   */
  async getMediaUrl(s3Key: string): Promise<string> {
    return this.s3Service.getS3Link({
      key: s3Key,
      expiresIn: 3600, // 1 hour
    });
  }

  /**
   * Publish a single image post
   */
  async publishImage({
    accountId,
    imageUrl,
    caption,
  }: {
    accountId: string;
    imageUrl: string;
    caption: string;
  }): Promise<{ igMediaId: string }> {
    const account = await this.getAccount(accountId);

    // Step 1: Create media container
    const containerRes = await this.createContainer({
      igUserId: account.accountId,
      accessToken: account.accessToken,
      params: {
        image_url: imageUrl,
        caption,
      },
    });

    // Step 2: Wait for processing
    await this.waitForContainer(containerRes.id, account.accessToken);

    // Step 3: Publish
    const publishRes = await this.publish({
      igUserId: account.accountId,
      accessToken: account.accessToken,
      containerId: containerRes.id,
    });

    return { igMediaId: publishRes.id };
  }

  /**
   * Publish a carousel (2-10 images/videos)
   */
  async publishCarousel({
    accountId,
    mediaUrls,
    caption,
  }: {
    accountId: string;
    mediaUrls: { url: string; type: 'image' | 'video' }[];
    caption: string;
  }): Promise<{ igMediaId: string }> {
    const account = await this.getAccount(accountId);

    // Step 1: Create individual containers for each item
    const childIds: string[] = [];
    for (const media of mediaUrls) {
      const params: Record<string, string> =
        media.type === 'video'
          ? { video_url: media.url, media_type: 'VIDEO', is_carousel_item: 'true' }
          : { image_url: media.url, is_carousel_item: 'true' };

      const container = await this.createContainer({
        igUserId: account.accountId,
        accessToken: account.accessToken,
        params,
      });

      await this.waitForContainer(container.id, account.accessToken);
      childIds.push(container.id);
    }

    // Step 2: Create carousel container
    const carouselRes = await this.createContainer({
      igUserId: account.accountId,
      accessToken: account.accessToken,
      params: {
        media_type: 'CAROUSEL',
        caption,
        children: childIds.join(','),
      },
    });

    await this.waitForContainer(carouselRes.id, account.accessToken);

    // Step 3: Publish carousel
    const publishRes = await this.publish({
      igUserId: account.accountId,
      accessToken: account.accessToken,
      containerId: carouselRes.id,
    });

    return { igMediaId: publishRes.id };
  }

  /**
   * Publish a reel (video)
   */
  async publishReel({
    accountId,
    videoUrl,
    caption,
  }: {
    accountId: string;
    videoUrl: string;
    caption: string;
  }): Promise<{ igMediaId: string }> {
    const account = await this.getAccount(accountId);

    // Step 1: Create reel container
    const containerRes = await this.createContainer({
      igUserId: account.accountId,
      accessToken: account.accessToken,
      params: {
        video_url: videoUrl,
        caption,
        media_type: 'REELS',
      },
    });

    // Step 2: Wait for video processing (can take 30-120s)
    await this.waitForContainer(containerRes.id, account.accessToken, 40, 5000);

    // Step 3: Publish
    const publishRes = await this.publish({
      igUserId: account.accountId,
      accessToken: account.accessToken,
      containerId: containerRes.id,
    });

    return { igMediaId: publishRes.id };
  }

  /**
   * Check publishing rate limit for an account
   */
  async checkRateLimit(accountId: string): Promise<{ quota: number; used: number }> {
    const account = await this.getAccount(accountId);

    const res = await fetch(
      `${IG_API_BASE}/${account.accountId}/content_publishing_limit?fields=config,quota_usage&access_token=${account.accessToken}`,
    );
    const data = await res.json();

    if (data.error) {
      this.logger.warn(`Rate limit check failed: ${data.error.message}`);
      return { quota: 50, used: 0 }; // Default fallback
    }

    const config = data.data?.[0]?.config ?? {};
    const usage = data.data?.[0]?.quota_usage ?? 0;

    return {
      quota: config.quota_total ?? 50,
      used: usage,
    };
  }

  // ── Private helpers ─────────────────────────────────────────

  private async createContainer({
    igUserId,
    accessToken,
    params,
  }: {
    igUserId: string;
    accessToken: string;
    params: Record<string, string>;
  }): Promise<IGContainerResponse> {
    const body = new URLSearchParams({ ...params, access_token: accessToken });

    const res = await fetch(`${IG_API_BASE}/${igUserId}/media`, {
      method: 'POST',
      body,
    });

    if (!res.ok) {
      const text = await res.text();
      this.logger.error(`IG API HTTP ${res.status}: ${text}`);
      throw new HttpException(`Instagram API error (HTTP ${res.status})`, HttpStatus.BAD_GATEWAY);
    }

    const data: IGContainerResponse = await res.json();

    if ((data as any).error) {
      const err = (data as any).error;
      this.logger.error(`IG container creation failed: ${err.message}`);
      throw new HttpException(
        `Instagram error: ${err.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    return data;
  }

  private async waitForContainer(
    containerId: string,
    accessToken: string,
    maxAttempts = 20,
    intervalMs = 3000,
  ): Promise<void> {
    for (let i = 0; i < maxAttempts; i++) {
      const res = await fetch(
        `${IG_API_BASE}/${containerId}?fields=status_code&access_token=${accessToken}`,
      );
      const data = await res.json();

      if (data.status_code === 'FINISHED') return;

      if (data.status_code === 'ERROR') {
        throw new HttpException(
          `Instagram media processing failed for container ${containerId}`,
          HttpStatus.BAD_REQUEST,
        );
      }

      // IN_PROGRESS — wait and retry
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }

    throw new HttpException(
      'Instagram media processing timed out',
      HttpStatus.REQUEST_TIMEOUT,
    );
  }

  private async publish({
    igUserId,
    accessToken,
    containerId,
  }: {
    igUserId: string;
    accessToken: string;
    containerId: string;
  }): Promise<IGPublishResponse> {
    const body = new URLSearchParams({
      creation_id: containerId,
      access_token: accessToken,
    });

    const res = await fetch(`${IG_API_BASE}/${igUserId}/media_publish`, {
      method: 'POST',
      body,
    });

    if (!res.ok) {
      const text = await res.text();
      this.logger.error(`IG publish HTTP ${res.status}: ${text}`);
      throw new HttpException(`Instagram publish error (HTTP ${res.status})`, HttpStatus.BAD_GATEWAY);
    }

    const data: IGPublishResponse = await res.json();

    if ((data as any).error) {
      const err = (data as any).error;
      this.logger.error(`IG publish failed: ${err.message}`);
      throw new HttpException(
        `Instagram publish error: ${err.message}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    return data;
  }
}
