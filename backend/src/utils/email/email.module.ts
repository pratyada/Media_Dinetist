import { MailerModule } from '@nestjs-modules/mailer';
import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ValidatedConfigService } from 'src/utils/types';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { EmailConsumer } from './email.processor';
import { join } from 'path';
import * as aws from '@aws-sdk/client-ses';
import { QueueModules } from '../constants';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ValidatedConfigService) => ({
        redis: {
          host: configService.get('REDIS_HOST'),
          port: +configService.get('REDIS_PORT'),
        },
        defaultJobOptions: {
          delay: 85,
          removeOnComplete: 5000,
        },
      }),
    }),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ValidatedConfigService) => {
        const sesClient = new aws.SES({
          credentials: {
            accessKeyId: configService.get('AWS_ACCESS_KEY'),
            secretAccessKey: configService.get('AWS_SECRET_KEY'),
          },
          region: configService.get('AWS_REGION'),
        });

        return {
          transport: {
            SES: {
              ses: sesClient,
              aws,
            },
          },
          defaults: {
            from: {
              name: 'Dinetist Media',
              address: configService.get('EMAIL_USERNAME'),
            },
          },
          template: {
            dir: join(__dirname, 'templates'),
            adapter: new HandlebarsAdapter(),
            options: {
              strict: true,
            },
          },
          options: {
            partials: {
              dir: join(__dirname, 'templates', 'partials'),
              options: {
                strict: true,
              },
            },
          },
        };
      },
    }),
    QueueModules.EMAIL,
    MailModule,
  ],
  providers: [EmailConsumer, ValidatedConfigService],
  exports: [QueueModules.EMAIL],
})
export class EmailModule {}
