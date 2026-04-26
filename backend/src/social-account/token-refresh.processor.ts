import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import dayjs from 'dayjs';
import { QUEUES } from 'src/utils/constants';
import { SocialAccountRepository } from './repositories/social-account.repository';
import { SocialAccountStatus } from './schemas/social-account.schema';
import { SocialAccountService } from './social-account.service';

@Processor(QUEUES.TOKEN_REFRESH)
export class TokenRefreshConsumer {
  private readonly logger = new Logger(TokenRefreshConsumer.name);

  constructor(
    private readonly socialAccountRepository: SocialAccountRepository,
    private readonly socialAccountService: SocialAccountService,
  ) {}

  @Process()
  async refreshExpiring(job: Job) {
    this.logger.log('Checking for tokens expiring within 7 days...');

    const sevenDaysFromNow = dayjs().add(7, 'day').toDate();

    const expiringAccounts = await this.socialAccountRepository.findAll({
      filter: {
        status: SocialAccountStatus.ACTIVE,
        tokenExpiresAt: { $lte: sevenDaysFromNow },
      },
    });

    this.logger.log(`Found ${expiringAccounts.length} accounts with expiring tokens`);

    for (const account of expiringAccounts) {
      try {
        await this.socialAccountService.refreshToken(
          account._id.toString(),
          account.propertyId,
        );
        this.logger.log(`Refreshed token for @${account.accountName}`);
      } catch (err) {
        this.logger.error(
          `Failed to refresh token for @${account.accountName}: ${err.message}`,
        );
      }
    }

    return { refreshed: expiringAccounts.length };
  }
}
