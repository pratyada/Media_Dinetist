import { Injectable } from '@nestjs/common';
import {
  IAggregateEntity,
  IFindOneEntity,
  IUpdateEntity,
} from 'src/utils/types';
import { MailLinkRepository } from './repositories/mail-link.repository';
import { MailLinkDocument } from './schemas/mail-link.schema';

@Injectable()
export class MailLinkService {
  constructor(private mailLinkRepository: MailLinkRepository) {}

  async find(options: IFindOneEntity<MailLinkDocument>) {
    return await this.mailLinkRepository.findOne(options);
  }

  async aggregate(options: IAggregateEntity) {
    return await this.mailLinkRepository.aggregate(options);
  }

  async update(options: IUpdateEntity<MailLinkDocument>) {
    return await this.mailLinkRepository.update(options);
  }

  async create(data: Partial<MailLinkDocument>) {
    return await this.mailLinkRepository.create(data);
  }
}
