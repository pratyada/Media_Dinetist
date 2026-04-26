import { Injectable } from '@nestjs/common';
import {
  IAggregateEntity,
  ICountEntity,
  IFindAllEntity,
  IFindOneEntity,
  IUpdateEntity,
} from 'src/utils/types';
import { MailRepository } from './repositories/mail.repository';
import { MailDocument } from './schemas/mail.schema';
import { IListMailFilters, MailStatus } from './mail.types';
import { MailLookup, MailLookupName } from './helpers/mail.helper';
import { FilterQuery, Types } from 'mongoose';
import { generatePaginationFilters, getPaginatedData } from 'src/utils/helper';
import { LIST_MAIL_STATS_DEFAULT_SIZE } from './mail.constants';

@Injectable()
export class MailService {
  constructor(private mailRepository: MailRepository) {}

  async findMany(options: IFindAllEntity<MailDocument>) {
    return await this.mailRepository.findAll(options);
  }

  async findMail(options: IFindOneEntity<MailDocument>) {
    return await this.mailRepository.findOne(options);
  }

  async aggregate(options: IAggregateEntity) {
    return await this.mailRepository.aggregate(options);
  }

  async updateMail(options: IUpdateEntity<MailDocument>) {
    return await this.mailRepository.update(options);
  }

  async createMail(data: Partial<MailDocument>) {
    return await this.mailRepository.create(data);
  }

  async count(params: ICountEntity<MailDocument>) {
    return await this.mailRepository.count(params);
  }

  async getAnalytics({
    search,
    propertyId,
  }: {
    search?: string;
    propertyId: Types.ObjectId;
  }) {
    const condition: FilterQuery<MailDocument> = {
      status: MailStatus.SENT,
      propertyId,
    };

    if (search) {
      condition['$or'] = [
        {
          [`${MailLookupName.user}.email`]: search,
        },
        {
          tag: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          to: {
            $regex: search,
            $options: 'i',
          },
        },
        {
          from: {
            $regex: search,
            $options: 'i',
          },
        },
      ];
    }

    const mailAnalytics = await this.mailRepository.aggregate<{
      openCount: number;
      clickCount: number;
      mailSent: number;
    }>({
      pipeline: [
        ...MailLookup().user,
        {
          $match: condition,
        },
        {
          $group: {
            _id: { $max: 1 },
            openCount: {
              $sum: '$openCount',
            },
            clickCount: {
              $sum: '$clickCount',
            },
            mailSent: {
              $sum: 1,
            },
          },
        },
      ],
    });

    const bounceCount = await this.mailRepository.count({
      filter: {
        status: MailStatus.BOUNCED,
        propertyId,
      },
    });

    return {
      mailOpened: mailAnalytics[0]?.openCount || 0,
      mailSent: mailAnalytics[0]?.mailSent || 0,
      clickCount: mailAnalytics[0]?.clickCount || 0,
      bounceCount,
    };
  }

  async listMailStats({
    params,
    propertyId,
  }: {
    params: IListMailFilters;
    propertyId: Types.ObjectId;
  }) {
    const { limit, page, skip } = generatePaginationFilters({
      filters: { limit: params.limit, page: params.page },
      defaultLimit: LIST_MAIL_STATS_DEFAULT_SIZE,
    });

    const where: FilterQuery<MailDocument> = {
      status: MailStatus.SENT,
      propertyId,
    };

    if (params.search) {
      where.$or = [
        {
          [`${MailLookupName.user}.email`]: params.search,
        },
        {
          tag: {
            $regex: params.search,
            $options: 'i',
          },
        },
        {
          to: {
            $regex: params.search,
            $options: 'i',
          },
        },
        {
          from: {
            $regex: params.search,
            $options: 'i',
          },
        },
      ];
    }

    const mails = await this.mailRepository.aggregate({
      pipeline: [
        ...MailLookup().user,
        {
          $match: where,
        },
        {
          $sort: {
            createdAt: -1,
          },
        },
        {
          $skip: skip,
        },
        {
          $limit: limit,
        },
      ],
    });

    const count = await this.mailRepository.aggregate<{ count: number }>({
      pipeline: [
        ...MailLookup().user,
        {
          $match: where,
        },
        {
          $count: 'count',
        },
      ],
    });

    return getPaginatedData({
      result: {
        count: count[0]?.count || 0,
        data: mails,
      },
      settings: {
        limit,
        page,
        skip,
      },
    });
  }
}
