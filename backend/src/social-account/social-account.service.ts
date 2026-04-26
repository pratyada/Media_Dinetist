import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Types } from 'mongoose';
import { SocialAccountRepository } from './repositories/social-account.repository';
import { SocialAccountStatus, SocialPlatform } from './schemas/social-account.schema';

@Injectable()
export class SocialAccountService {
  private readonly fbAppId: string;
  private readonly fbAppSecret: string;
  private readonly fbRedirectUri: string;

  constructor(
    private readonly socialAccountRepository: SocialAccountRepository,
    private readonly configService: ConfigService,
  ) {
    this.fbAppId = this.configService.get('FACEBOOK_APP_ID') ?? '';
    this.fbAppSecret = this.configService.get('FACEBOOK_APP_SECRET') ?? '';
    this.fbRedirectUri = this.configService.get('FACEBOOK_REDIRECT_URI') ?? '';
  }

  getOAuthUrl(platform: SocialPlatform) {
    if (platform === SocialPlatform.INSTAGRAM) {
      const scopes = [
        'instagram_basic',
        'instagram_content_publish',
        'instagram_manage_insights',
        'pages_show_list',
        'pages_read_engagement',
      ].join(',');

      return `https://www.facebook.com/v19.0/dialog/oauth?client_id=${this.fbAppId}&redirect_uri=${encodeURIComponent(this.fbRedirectUri)}&scope=${scopes}&response_type=code`;
    }

    throw new HttpException('Unsupported platform', HttpStatus.BAD_REQUEST);
  }

  async handleOAuthCallback({
    code,
    propertyId,
    userId,
  }: {
    code: string;
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
  }) {
    // Exchange code for short-lived token
    const tokenUrl = `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${this.fbAppId}&redirect_uri=${encodeURIComponent(this.fbRedirectUri)}&client_secret=${this.fbAppSecret}&code=${code}`;
    const tokenRes = await fetch(tokenUrl);
    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      throw new HttpException(
        tokenData.error.message ?? 'OAuth failed',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Exchange for long-lived token
    const longTokenUrl = `https://graph.facebook.com/v19.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${this.fbAppId}&client_secret=${this.fbAppSecret}&fb_exchange_token=${tokenData.access_token}`;
    const longTokenRes = await fetch(longTokenUrl);
    const longTokenData = await longTokenRes.json();

    const longLivedToken = longTokenData.access_token ?? tokenData.access_token;
    const expiresIn = longTokenData.expires_in ?? 5184000; // 60 days default

    // Get user's Facebook pages
    const pagesRes = await fetch(
      `https://graph.facebook.com/v19.0/me/accounts?access_token=${longLivedToken}`,
    );
    const pagesData = await pagesRes.json();

    if (!pagesData.data?.length) {
      throw new HttpException(
        'No Facebook Pages found. Instagram Business account must be linked to a Facebook Page.',
        HttpStatus.BAD_REQUEST,
      );
    }

    const connectedAccounts = [];

    for (const page of pagesData.data) {
      // Get Instagram Business Account linked to this page
      const igRes = await fetch(
        `https://graph.facebook.com/v19.0/${page.id}?fields=instagram_business_account&access_token=${page.access_token}`,
      );
      const igData = await igRes.json();

      if (!igData.instagram_business_account) continue;

      const igAccountId = igData.instagram_business_account.id;

      // Get Instagram account details
      const igDetailRes = await fetch(
        `https://graph.facebook.com/v19.0/${igAccountId}?fields=username,name&access_token=${page.access_token}`,
      );
      const igDetail = await igDetailRes.json();

      // Check if already connected
      const existing = await this.socialAccountRepository.findOne({
        filter: { propertyId, accountId: igAccountId },
      });

      if (existing) {
        // Update token
        await this.socialAccountRepository.update({
          filter: { _id: existing._id },
          update: {
            $set: {
              accessToken: longLivedToken,
              pageAccessToken: page.access_token,
              tokenExpiresAt: new Date(Date.now() + expiresIn * 1000),
              tokenRefreshedAt: new Date(),
              status: SocialAccountStatus.ACTIVE,
            },
          },
        });
        connectedAccounts.push(existing);
      } else {
        const account = await this.socialAccountRepository.create({
          propertyId,
          platform: SocialPlatform.INSTAGRAM,
          accountName: igDetail.username ?? igDetail.name ?? page.name,
          accountId: igAccountId,
          accessToken: longLivedToken,
          tokenExpiresAt: new Date(Date.now() + expiresIn * 1000),
          tokenRefreshedAt: new Date(),
          pageId: page.id,
          pageAccessToken: page.access_token,
          status: SocialAccountStatus.ACTIVE,
          connectedBy: userId,
        });
        connectedAccounts.push(account);
      }
    }

    if (!connectedAccounts.length) {
      throw new HttpException(
        'No Instagram Business accounts found linked to your Facebook Pages.',
        HttpStatus.BAD_REQUEST,
      );
    }

    return connectedAccounts;
  }

  async updateBrandConfig({
    accountId,
    propertyId,
    data,
  }: {
    accountId: string;
    propertyId: Types.ObjectId;
    data: {
      label?: string;
      description?: string;
      tone?: string;
      theme?: string;
      contentTemplate?: string;
      targetAudience?: string;
      defaultHashtags?: string[];
      brandVoice?: string;
    };
  }) {
    const account = await this.socialAccountRepository.findOne({
      filter: { _id: accountId, propertyId },
    });

    if (!account) {
      throw new HttpException('Account not found', HttpStatus.NOT_FOUND);
    }

    await this.socialAccountRepository.update({
      filter: { _id: accountId },
      update: { $set: data },
    });

    return { message: 'Brand config updated' };
  }

  async listAccounts(propertyId: Types.ObjectId) {
    return this.socialAccountRepository.findAll({
      filter: { propertyId },
    });
  }

  async findOne(filter: any) {
    return this.socialAccountRepository.findOne({ filter });
  }

  async disconnect({
    accountId,
    propertyId,
  }: {
    accountId: string;
    propertyId: Types.ObjectId;
  }) {
    const account = await this.socialAccountRepository.findOne({
      filter: { _id: accountId, propertyId },
    });

    if (!account) {
      throw new HttpException('Account not found', HttpStatus.NOT_FOUND);
    }

    await this.socialAccountRepository.update({
      filter: { _id: accountId },
      update: { $set: { status: SocialAccountStatus.DISCONNECTED } },
    });

    return { message: 'Account disconnected' };
  }

  async refreshToken(accountId: string, propertyId: Types.ObjectId) {
    const account = await this.socialAccountRepository.findOne({
      filter: { _id: accountId, propertyId },
    });

    if (!account) {
      throw new HttpException('Account not found', HttpStatus.NOT_FOUND);
    }

    const refreshUrl = `https://graph.facebook.com/v19.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${this.fbAppId}&client_secret=${this.fbAppSecret}&fb_exchange_token=${account.accessToken}`;
    const res = await fetch(refreshUrl);
    const data = await res.json();

    if (data.error) {
      await this.socialAccountRepository.update({
        filter: { _id: accountId },
        update: { $set: { status: SocialAccountStatus.EXPIRED } },
      });
      throw new HttpException('Token refresh failed. Please reconnect.', HttpStatus.BAD_REQUEST);
    }

    await this.socialAccountRepository.update({
      filter: { _id: accountId },
      update: {
        $set: {
          accessToken: data.access_token,
          tokenExpiresAt: new Date(Date.now() + (data.expires_in ?? 5184000) * 1000),
          tokenRefreshedAt: new Date(),
          status: SocialAccountStatus.ACTIVE,
        },
      },
    });

    return { message: 'Token refreshed' };
  }
}
