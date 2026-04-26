import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailController } from './mail.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Mail, MailSchema } from './schemas/mail.schema';
import { MailRepository } from './repositories/mail.repository';
import { ValidatedConfigService } from 'src/utils/types';
import { MailLink, MailLinkSchema } from './schemas/mail-link.schema';
import { MailLinkRepository } from './repositories/mail-link.repository';
import { MailLinkService } from './mail-link.service';
import { ConfigModule } from '@nestjs/config';
import { CustomerModule } from 'src/customer/customer.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Mail.name, schema: MailSchema },
      { name: MailLink.name, schema: MailLinkSchema },
    ]),
    ConfigModule,
    CustomerModule,
  ],
  controllers: [MailController],
  providers: [
    MailService,
    MailRepository,
    ValidatedConfigService,
    MailLinkRepository,
    MailLinkService,
  ],
  exports: [MailService, MailLinkService],
})
export class MailModule {}
