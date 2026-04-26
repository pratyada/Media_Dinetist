import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpException,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Redirect,
  Req,
  UseGuards,
} from '@nestjs/common';
import { MailLinkService } from './mail-link.service';
import { MailService } from './mail.service';
import { ConfigService } from '@nestjs/config';
import axios, { HttpStatusCode } from 'axios';
import {
  ACL_KEY,
  SNS_MESSAGE_TYPE,
  SNS_MESSAGE_TYPE_VERIFICATION_FIELDS,
} from 'src/utils/constants';
import { Request } from 'express';
import { MailStatus } from './mail.types';
import { CustomerService } from 'src/customer/customer.service';
import { verifySignature } from 'src/utils/sns';
import dayjs from 'dayjs';
import { Types } from 'mongoose';
import { ACL } from 'src/utils/decorators/acl.decorator';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AclGuard } from 'src/auth/acl.guard';
import { IRequestWithUser } from 'src/utils/types';
import { LIST_MAIL_STATS_DEFAULT_SIZE } from './mail.constants';

@Controller('mail')
export class MailController {
  constructor(
    private readonly mailService: MailService,
    private readonly mailLinkService: MailLinkService,
    private readonly configService: ConfigService,
    private readonly customerService: CustomerService,
  ) {}

  @Get('/:id/dinetist.png')
  async trackMail(@Param('id') id: string) {
    const openedDate = new Date();
    const mail = await this.mailService.findMail({
      filter: {
        _id: id,
      },
    });

    if (
      mail &&
      dayjs(openedDate).isAfter(dayjs(mail.createdAt).add(30, 'seconds'))
    ) {
      mail.openedAt = openedDate;
      mail.openCount = mail.openCount + 1;
      await mail.save();
    }

    return 'success';
  }

  @Get('/:id/stats/url')
  @Redirect('https://app.dinetist.com', 302)
  async trackLinks(
    @Param('id') id: string,
    @Query('link_url') url: string,
    @Req() request: Request,
  ) {
    if (
      url.includes(
        [this.configService.get('AWS_STORAGE_BUCKET') ?? '', 's3.amazonaws.com']
          .filter((i) => !!i)
          .join('.'),
      )
    ) {
      return {
        url,
      };
    }

    const objectId = new Types.ObjectId(id);

    const clickedDate = new Date();
    const mail = await this.mailService.findMail({
      filter: {
        _id: objectId,
      },
    });

    if (
      mail &&
      dayjs(clickedDate).isAfter(dayjs(mail.createdAt).add(30, 'seconds'))
    ) {
      await this.mailService.updateMail({
        filter: {
          _id: objectId,
        },
        update: {
          $inc: {
            clickCount: 1,
          },
          $set: {
            clickedAt: clickedDate,
          },
        },
      });

      await this.mailLinkService.create({
        mailId: objectId,
        link: url,
        agent: request.headers['user-agent'],
        acceptedFormats: request.headers.accept,
      });

      return {
        url,
      };
    }
  }

  @Post('/ses')
  async trackStatus(@Body() data: any, @Req() req: Request) {
    if (!req.headers['x-amz-sns-message-type']) {
      throw new HttpException(
        {
          message: 'Invalid request',
        },
        HttpStatusCode.BadRequest,
      );
    }

    switch (req.headers['x-amz-sns-message-type']) {
      case SNS_MESSAGE_TYPE.SubscriptionConfirmation:
        const certResponse = await axios.get(data.SigningCertURL);
        // Validating request signature
        if (
          !data.SigningCertURL ||
          !verifySignature({
            payload:
              SNS_MESSAGE_TYPE_VERIFICATION_FIELDS.SubscriptionConfirmation.filter(
                (item) => data[item],
              )
                .map((item) => `${item}\n${data[item]}`)
                .join('\n') + '\n',
            certificate: certResponse.data,
            signature: data.Signature,
            signatureVersion: data.SignatureVersion,
          })
        ) {
          throw new HttpException(
            {
              message: 'Invalid Signature',
            },
            HttpStatusCode.BadRequest,
          );
        }

        // Confirming subscription
        await axios.get(data.SubscribeURL);
        return 'OK';
      case SNS_MESSAGE_TYPE.Notification:
        switch (data.notificationType) {
          case 'Delivery':
            await this.mailService.updateMail({
              update: {
                $set: {
                  status: MailStatus.SENT,
                },
              },
              filter: {
                messageId: data.mail.messageId,
              },
            });
            break;
          case 'Bounce':
            // Updating mail status
            await this.mailService.updateMail({
              update: {
                $set: {
                  status: MailStatus.BOUNCED,
                },
              },
              filter: {
                messageId: data.mail.messageId,
              },
            });

            // Updating contact bounce count
            await this.customerService.update({
              update: {
                $inc: {
                  bounceCount: 1,
                },
              },
              filter: {
                email: {
                  $in: data.bounce.bouncedRecipients.map(
                    (email: any) => email.emailAddress,
                  ),
                },
              },
            });

            break;
          default:
            break;
        }
        return 'OK';
      case SNS_MESSAGE_TYPE.UnSubscriptionConfirmation:
        return 'OK';
      default:
    }
  }

  @ACL(ACL_KEY.TEMPLATE.READ_ANALYTICS)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('/analytics')
  async getAnalytics(
    @Req() req: IRequestWithUser,
    @Query('search') search?: string,
  ) {
    const data = await this.mailService.getAnalytics({
      search,
      propertyId: req.user.propertyId,
    });
    return {
      data,
    };
  }

  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('/stats')
  async mailStats(
    @Req() req: IRequestWithUser,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query(
      'limit',
      new DefaultValuePipe(LIST_MAIL_STATS_DEFAULT_SIZE),
      ParseIntPipe,
    )
    limit: number,
    @Query('search') search?: string,
  ) {
    return await this.mailService.listMailStats({
      params: {
        page,
        limit,
        search,
      },
      propertyId: req.user.propertyId,
    });
  }
}
