import { InjectQueue } from '@nestjs/bull';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Queue } from 'bull';
import { Types } from 'mongoose';
import { PropertyService } from 'src/property/property.service';
import { UserRole } from 'src/user/user.types';
import { QUEUES } from 'src/utils/constants';
import { generatePaginationFilters, getPaginatedData } from 'src/utils/helper';
import { S3Service } from 'src/utils/s3/s3.service';
import { IFindOneEntity, IUpdateEntity } from 'src/utils/types';
import { ListTemplateDto } from './dto/list-template.dto';
import { SendTemplateDto } from './dto/send-template.dto';
import { TemplateRepository } from './repositories/template.repository';
import { TemplateDocument } from './schemas/template.schema';
import { LIST_TEMPLATE_DEFAULT_PAGE_SIZE } from './template.constants';
import { TemplateLookup } from './template.helper';
import { ITemplateOptions } from './template.types';

@Injectable()
export class TemplateService {
  constructor(
    private readonly s3Service: S3Service,
    private templateRepository: TemplateRepository,
    @InjectQueue(QUEUES.TEMPLATE)
    private templateQueue: Queue<ITemplateOptions>,
    private propertyService: PropertyService,
  ) {}

  async uploadFile(params: { file: Express.Multer.File }) {
    const { key } = await this.s3Service.uploadFileToS3({
      file: params.file,
      location: `public/template/images`,
      isPublic: true,
    });

    return this.s3Service.getPublicUrl({
      key,
    });
  }

  async create(data: Partial<TemplateDocument>) {
    return await this.templateRepository.create(data);
  }

  async update(options: IUpdateEntity<TemplateDocument>) {
    return await this.templateRepository.update(options);
  }

  async listTemplates({
    options,
    propertyId,
  }: {
    options: ListTemplateDto;
    propertyId: Types.ObjectId;
  }) {
    const { page, limit, skip } = generatePaginationFilters({
      defaultLimit: LIST_TEMPLATE_DEFAULT_PAGE_SIZE,
      filters: { limit: options.limit, page: options.page },
    });

    const templates = await this.templateRepository.aggregate({
      pipeline: [
        ...TemplateLookup().createdBy,
        {
          $match: {
            propertyId,
          },
        },
        {
          $sort: {
            createdAt: 1,
          },
        },
      ],
    });

    const count = await this.templateRepository.count({
      filter: {
        propertyId,
      },
    });

    return getPaginatedData({
      result: {
        count,
        data: templates,
      },
      settings: {
        page,
        limit,
        skip,
      },
    });
  }

  async findOne(options: IFindOneEntity<TemplateDocument>) {
    return await this.templateRepository.findOne(options);
  }

  async sendTemplate(params: {
    data: SendTemplateDto;
    templateId: string;
    userId: Types.ObjectId;
    propertyId: Types.ObjectId;
  }) {
    const { data, templateId, userId, propertyId } = params;

    const template = await this.templateRepository.findOne({
      filter: {
        _id: templateId,
      },
    });

    if (!template) {
      throw new HttpException('Template not found', HttpStatus.NOT_FOUND);
    }

    const property = await this.propertyService.getPropertyDetails({
      filter: {
        _id: propertyId,
      },
    });

    if (!property?.marketingEmails || property.marketingEmails.length === 0) {
      throw new HttpException(
        'Please set marketing email in Settings to send mails',
        HttpStatus.BAD_REQUEST,
      );
    }

    await this.templateQueue.add('template', {
      data: {
        html: template.html,
        subject: template.subject,
      },
      userId: userId.toString(),
      tag: template.name,
      templateId: template.id,
      count: data.count,
      category: data.category,
      propertyId: propertyId.toString(),
      emailList: property.marketingEmails,
    });
  }

  async deleteTemplate(params: {
    templateId: string;
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
    userRole: string;
  }) {
    const doesTemplateExists = await this.templateRepository.findOne({
      filter: {
        _id: params.templateId,
        propertyId: params.propertyId,
      },
    });

    if (!doesTemplateExists) {
      throw new HttpException('Template not found', HttpStatus.NOT_FOUND);
    }

    if (
      doesTemplateExists.createdBy !== params.userId &&
      params.userRole !== UserRole.ADMIN
    ) {
      throw new HttpException(
        "Cannot delete other user's templates",
        HttpStatus.FORBIDDEN,
      );
    }

    await this.templateRepository.remove({
      filter: {
        _id: params.templateId,
      },
    });

    return {
      message: 'Success',
    };
  }
}
