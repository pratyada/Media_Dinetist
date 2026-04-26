import { ISendMailOptions, MailerService } from '@nestjs-modules/mailer';
import {
  OnQueueCompleted,
  OnQueueFailed,
  Process,
  Processor,
} from '@nestjs/bull';
import { Job } from 'bull';
import { QUEUES } from '../constants';
import { MailService } from 'src/mail/mail.service';
import { MailStatus } from 'src/mail/mail.types';

export interface ISendMail extends ISendMailOptions {
  track?: boolean;
}

@Processor(QUEUES.EMAIL)
export class EmailConsumer {
  constructor(
    private mailerService: MailerService,
    private mailService: MailService,
  ) {}

  @Process()
  async sendMail(job: Job<ISendMail>) {
    const { data } = job;

    return await this.mailerService.sendMail(data);
  }

  @OnQueueCompleted()
  async onComplete(job: Job<ISendMail>) {
    console.log(`${job.id} success`);

    if (job.data.track && job.returnvalue?.response) {
      await this.mailService.updateMail({
        update: {
          $set: {
            messageId: job.returnvalue?.response,
          },
        },
        filter: {
          _id: job.id,
        },
      });
    }
  }

  @OnQueueFailed()
  async onError(job: Job<ISendMail>, err: Error) {
    console.log(err);

    if (job.data.track) {
      await this.mailService.updateMail({
        update: {
          $set: {
            status: MailStatus.FAILED,
          },
        },
        filter: {
          _id: job.id,
        },
      });
    }
  }
}
