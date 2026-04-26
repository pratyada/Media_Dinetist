import { InjectQueue, Process, Processor } from '@nestjs/bull';
import { Job, Queue } from 'bull';
import { MailService } from 'src/mail/mail.service';
import { ValidatedConfigService } from 'src/utils/types';
import { FilterQuery, Types } from 'mongoose';
import { CustomerService } from 'src/customer/customer.service';
import { CustomerDocument } from 'src/customer/schemas/customer.schema';
import { ITemplateOptions } from './template.types';
import { QUEUES } from 'src/utils/constants';
import { ISendMail } from 'src/utils/email/email.processor';

@Processor('template')
export class TemplateConsumer {
  private emailList = ['connect@dinetist.com'];

  private index = 0;

  constructor(
    @InjectQueue(QUEUES.EMAIL) private emailQueue: Queue<ISendMail>,
    private mailService: MailService,
    private configService: ValidatedConfigService,
    private customerService: CustomerService,
  ) {}

  @Process({ concurrency: 1, name: 'template' })
  async sendEmail(job: Job<ITemplateOptions>) {
    try {
      const data = job.data;

      const userId = new Types.ObjectId(data.userId);
      const templateId = new Types.ObjectId(data.templateId);
      const propertyId = new Types.ObjectId(data.propertyId);

      const conditionForContacts: FilterQuery<CustomerDocument> = {
        unsubscribeDate: null,
        deletedAt: null,
        $or: [
          {
            bounceCount: {
              $lt: 1,
            },
          },
          {
            bounceCount: null,
          },
        ],
      };

      if (!data.category?.includes('testing')) {
        const emailsAlreadySent = await this.mailService.findMany({
          filter: {
            templateId,
            propertyId,
          },
          projection: {
            to: 1,
            _id: 0,
          },
        });

        conditionForContacts.email = {
          $nin: emailsAlreadySent.map((email) => email.to),
        };
      }

      if (data.category && data.category.length > 0) {
        conditionForContacts.category = {
          $in: data.category,
        };
      }

      const contacts = await this.customerService.findMany({
        filter: conditionForContacts,
        limit: data.count,
      });

      if (contacts.length === 0) {
        return;
      }

      const emails = contacts.map((contact) => contact.email);

      const existingContacts = await this.customerService.findMany({
        filter: {
          email: {
            $in: emails,
          },
          deletedAt: null,
        },
      });

      for (const email of emails) {
        let doesContactExist = existingContacts.find(
          (existingContact) =>
            existingContact.email.toLowerCase() === email.toLowerCase(),
        );

        if (!doesContactExist) {
          doesContactExist = await this.customerService.create({
            email,
            createdBy: userId,
          });
          existingContacts.push(doesContactExist);
        }

        const from = (data.emailList ?? this.emailList)[this.index];

        const mailTrackingDetails = await this.mailService.createMail({
          to: email,
          customerId: doesContactExist?._id,
          templateId: templateId,
          userId,
          tag: data.tag,
          from,
          data: data.data,
          propertyId,
        });

        await this.emailQueue.add(
          {
            ...data.data,
            to: email,
            from,
            html: data.data.html
              ? this.processHtmlContent({
                  content: data.data.html.toString('utf-8'),
                  trackerToken: mailTrackingDetails._id.toString(),
                  contact: doesContactExist,
                })
              : undefined,
            context: data.data.context
              ? {
                  ...data.data.context,
                  trackerToken: mailTrackingDetails._id,
                  contactId: doesContactExist?._id?.toString(),
                }
              : undefined,
            track: true,
          },
          {
            jobId: mailTrackingDetails._id.toString(),
          },
        );

        this.index =
          (this.index + 1) % (data.emailList ?? this.emailList).length;
      }
    } catch (error) {
      console.log(error);
    }
  }

  processHtmlContent(params: {
    content: string;
    trackerToken: string;
    contact?: CustomerDocument;
    isSystemEmail?: boolean;
  }) {
    const { content, trackerToken, contact, isSystemEmail } = params;
    const rexp =
      /(\b(https?|ftp|file):\/\/([-A-Z0-9+&@#%?=~_|!:,.;]*)([-A-Z0-9+&@#%?\/=~_|!:,.;]*)[-A-Z0-9+&@#\/%=~_|])/gi;
    return (
      content
        .replace(
          rexp,
          `${this.configService.get(
            'API_URL',
          )}/mail/${trackerToken}/stats/url?link_url=$1`,
        )
        .replace('___name___', contact?.name || '') +
      (isSystemEmail || !contact
        ? ''
        : `<br/><br/>
      <p>Don&apos;t want to receive such mails. <a href="${this.configService.get(
        'API_URL',
      )}/contact/${
        contact?._id
      }/unsubscribe">Click Here</a> to unsubscribe.</p>`) +
      `<img src="${this.configService.get(
        'API_URL',
      )}/mail/${trackerToken}/dinetist.png" width="1" height="1" style="visibility: hidden;" />`
    );
  }
}
