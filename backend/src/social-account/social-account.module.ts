import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SocialAccount, SocialAccountSchema } from './schemas/social-account.schema';
import { SocialAccountRepository } from './repositories/social-account.repository';
import { SocialAccountService } from './social-account.service';
import { SocialAccountController } from './social-account.controller';
import { InstagramApiService } from './instagram-api.service';
import { TokenRefreshConsumer } from './token-refresh.processor';
import { S3Module } from 'src/utils/s3/s3.module';
import { QueueModules } from 'src/utils/constants';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SocialAccount.name, schema: SocialAccountSchema },
    ]),
    S3Module,
    QueueModules.TOKEN_REFRESH,
  ],
  controllers: [SocialAccountController],
  providers: [
    SocialAccountService,
    SocialAccountRepository,
    InstagramApiService,
    TokenRefreshConsumer,
  ],
  exports: [SocialAccountService, SocialAccountRepository, InstagramApiService],
})
export class SocialAccountModule {}
