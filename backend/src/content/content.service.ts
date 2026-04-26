import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Types, FilterQuery } from 'mongoose';
import dayjs from 'dayjs';
import { ContentRepository } from './repositories/content.repository';
import { ContentDocument, ContentStatus, PipelineStage } from './schemas/content.schema';
import { CreateContentDto, UpdateContentDto, UpdateContentStatusDto, GenerateCaptionDto } from './dto/create-content.dto';
import { ListContentDto } from './dto/list-content.dto';
import { ListPipelineDto, MoveContentDto, BrainDumpDto } from './dto/pipeline-content.dto';
import { ContentAiService } from './helpers/content-ai.service';
import { PropertyRepository } from 'src/property/repositories/property.repository';
import { SocialAccountRepository } from 'src/social-account/repositories/social-account.repository';
import { QUEUES } from 'src/utils/constants';

@Injectable()
export class ContentService {
  constructor(
    private readonly contentRepository: ContentRepository,
    private readonly contentAiService: ContentAiService,
    private readonly propertyRepository: PropertyRepository,
    private readonly socialAccountRepository: SocialAccountRepository,
    @InjectQueue(QUEUES.CONTENT_PUBLISH) private readonly publishQueue: Queue,
  ) {}

  async create({
    data,
    propertyId,
    userId,
  }: {
    data: CreateContentDto;
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
  }) {
    const content = await this.contentRepository.create({
      title: data.title,
      caption: data.caption,
      hashtags: data.hashtags,
      mediaType: data.mediaType,
      mediaAssets: data.mediaAssets?.map((id) => new Types.ObjectId(id)),
      socialAccountId: data.socialAccountId
        ? new Types.ObjectId(data.socialAccountId)
        : undefined,
      scheduledAt: data.scheduledAt,
      notes: data.notes,
      aiGenerated: data.aiGenerated,
      aiPrompt: data.aiPrompt,
      propertyId,
      createdBy: userId,
      status: data.status ?? ContentStatus.DRAFT,
    });

    return content;
  }

  async listContents({
    propertyId,
    options,
  }: {
    propertyId: Types.ObjectId;
    options: ListContentDto;
  }) {
    const filter: FilterQuery<ContentDocument> = { propertyId };

    if (options.status) filter.status = options.status;
    if (options.socialAccountId) filter.socialAccountId = options.socialAccountId;
    if (options.search) {
      filter.$or = [
        { title: { $regex: options.search, $options: 'i' } },
        { caption: { $regex: options.search, $options: 'i' } },
      ];
    }
    if (options.start || options.end) {
      filter.scheduledAt = {};
      if (options.start) filter.scheduledAt.$gte = new Date(options.start);
      if (options.end) filter.scheduledAt.$lte = new Date(options.end);
    }

    const page = options.page ?? 1;
    const limit = options.limit ?? 20;

    const [data, total] = await Promise.all([
      this.contentRepository.findAll({
        filter,
        sort: { scheduledAt: 1, createdAt: -1 },
        skip: (page - 1) * limit,
        limit,
      }),
      this.contentRepository.count({ filter }),
    ]);

    return { data, total, page, limit };
  }

  async getCalendar({
    propertyId,
    start,
    end,
  }: {
    propertyId: Types.ObjectId;
    start: string;
    end: string;
  }) {
    const filter: FilterQuery<ContentDocument> = {
      propertyId,
      scheduledAt: {
        $gte: new Date(start),
        $lte: new Date(end),
      },
    };

    const contents = await this.contentRepository.findAll({
      filter,
      sort: { scheduledAt: 1 },
    });

    // Group by date
    const calendar: Record<string, ContentDocument[]> = {};
    for (const content of contents) {
      if (!content.scheduledAt) continue;
      const dateKey = dayjs(content.scheduledAt).format('YYYY-MM-DD');
      if (!calendar[dateKey]) calendar[dateKey] = [];
      calendar[dateKey].push(content);
    }

    return { data: calendar };
  }

  async getContent(id: string, propertyId: Types.ObjectId) {
    const content = await this.contentRepository.findOne({
      filter: { _id: id, propertyId },
    });

    if (!content) {
      throw new HttpException('Content not found', HttpStatus.NOT_FOUND);
    }

    return content;
  }

  async update({
    id,
    propertyId,
    userId,
    data,
  }: {
    id: string;
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
    data: UpdateContentDto;
  }) {
    const content = await this.contentRepository.findOne({
      filter: { _id: id, propertyId },
    });

    if (!content) {
      throw new HttpException('Content not found', HttpStatus.NOT_FOUND);
    }

    await this.contentRepository.update({
      filter: { _id: id },
      update: { $set: { ...data, updatedBy: userId } },
    });

    return { message: 'Content updated' };
  }

  async updateStatus({
    id,
    propertyId,
    userId,
    data,
  }: {
    id: string;
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
    data: UpdateContentStatusDto;
  }) {
    const content = await this.contentRepository.findOne({
      filter: { _id: id, propertyId },
    });

    if (!content) {
      throw new HttpException('Content not found', HttpStatus.NOT_FOUND);
    }

    const updateFields: any = { status: data.status };
    if (data.notes) updateFields.notes = data.notes;

    if (data.status === ContentStatus.APPROVED) {
      updateFields.approvedBy = userId;
      updateFields.approvedAt = new Date();
    }

    await this.contentRepository.update({
      filter: { _id: id },
      update: { $set: updateFields },
    });

    return { message: `Status updated to ${data.status}` };
  }

  async delete(id: string, propertyId: Types.ObjectId) {
    const content = await this.contentRepository.findOne({
      filter: { _id: id, propertyId },
    });

    if (!content) {
      throw new HttpException('Content not found', HttpStatus.NOT_FOUND);
    }

    await this.contentRepository.remove({ filter: { _id: id } });
    return { message: 'Content deleted' };
  }

  async publishNow({
    id,
    propertyId,
  }: {
    id: string;
    propertyId: Types.ObjectId;
  }) {
    const content = await this.contentRepository.findOne({
      filter: { _id: id, propertyId },
    });

    if (!content) {
      throw new HttpException('Content not found', HttpStatus.NOT_FOUND);
    }

    if (!content.socialAccountId) {
      throw new HttpException(
        'No Instagram account selected. Please assign an account before publishing.',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!content.mediaAssets?.length) {
      throw new HttpException(
        'No media attached. Please add at least one image or video.',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (content.status === ContentStatus.PUBLISHED) {
      throw new HttpException('Already published', HttpStatus.BAD_REQUEST);
    }

    if (content.status === ContentStatus.PUBLISHING) {
      throw new HttpException('Already publishing', HttpStatus.BAD_REQUEST);
    }

    // Queue for immediate publishing
    await this.publishQueue.add(
      { contentId: id, propertyId: propertyId.toString() },
      { removeOnComplete: 10, removeOnFail: 50 },
    );

    await this.contentRepository.update({
      filter: { _id: id },
      update: { $set: { status: ContentStatus.PUBLISHING } },
    });

    return { message: 'Publishing to Instagram...' };
  }

  async scheduleContent({
    id,
    propertyId,
    scheduledAt,
  }: {
    id: string;
    propertyId: Types.ObjectId;
    scheduledAt: Date;
  }) {
    const content = await this.contentRepository.findOne({
      filter: { _id: id, propertyId },
    });

    if (!content) {
      throw new HttpException('Content not found', HttpStatus.NOT_FOUND);
    }

    if (!content.socialAccountId) {
      throw new HttpException(
        'No Instagram account selected',
        HttpStatus.BAD_REQUEST,
      );
    }

    const delay = Math.max(0, new Date(scheduledAt).getTime() - Date.now());

    await this.publishQueue.add(
      { contentId: id, propertyId: propertyId.toString() },
      { delay, removeOnComplete: 10, removeOnFail: 50 },
    );

    await this.contentRepository.update({
      filter: { _id: id },
      update: {
        $set: {
          status: ContentStatus.SCHEDULED,
          scheduledAt,
        },
      },
    });

    return { message: `Scheduled for ${dayjs(scheduledAt).format('DD MMM YYYY, h:mm A')}` };
  }

  async generateCaption({
    propertyId,
    data,
  }: {
    propertyId: Types.ObjectId;
    data: GenerateCaptionDto;
  }) {
    const property = await this.propertyRepository.findOne({
      filter: { _id: propertyId },
    });

    // Load per-account brand config if a social account is specified
    let accountBrand: any = undefined;
    if (data.socialAccountId) {
      const account = await this.socialAccountRepository.findOne({
        filter: { _id: data.socialAccountId, propertyId },
      });
      if (account) {
        accountBrand = {
          label: account.label,
          description: account.description,
          tone: account.tone,
          theme: account.theme,
          contentTemplate: account.contentTemplate,
          targetAudience: account.targetAudience,
          defaultHashtags: account.defaultHashtags,
          brandVoice: account.brandVoice,
        };
      }
    }

    return this.contentAiService.generateCaption({
      propertyName: property?.name ?? '',
      propertyType: 'Hotel & Restaurant',
      location: property ? `${property.city}, ${property.state}` : undefined,
      topic: data.topic,
      tone: data.tone,
      postType: data.postType,
      targetAudience: data.targetAudience,
      additionalContext: data.additionalContext,
      accountBrand,
    });
  }

  // ─── Pipeline Methods ───────────────────────────────────────────

  async listPipeline({
    propertyId,
    options,
  }: {
    propertyId: Types.ObjectId;
    options: ListPipelineDto;
  }) {
    const matchStage: FilterQuery<ContentDocument> = {
      propertyId,
      pipelineStage: { $exists: true, $ne: null },
    };

    if (options.format) matchStage.format = options.format;
    if (options.platform) matchStage.platform = options.platform;
    if (options.pipelineStage) matchStage.pipelineStage = options.pipelineStage;
    if (options.assignedTo)
      matchStage.assignedTo = new Types.ObjectId(options.assignedTo);
    if (options.search) {
      matchStage.$or = [
        { title: { $regex: options.search, $options: 'i' } },
        { caption: { $regex: options.search, $options: 'i' } },
        { brief: { $regex: options.search, $options: 'i' } },
      ];
    }
    if (options.start || options.end) {
      matchStage.createdAt = {};
      if (options.start) matchStage.createdAt.$gte = new Date(options.start);
      if (options.end) matchStage.createdAt.$lte = new Date(options.end);
    }

    const pipeline = [
      { $match: matchStage },
      { $sort: { position: 1 as const, createdAt: -1 as const } },
      {
        $group: {
          _id: '$pipelineStage',
          items: { $push: '$$ROOT' },
          count: { $sum: 1 },
        },
      },
    ];

    const results = await this.contentRepository.aggregate({ pipeline });

    // Build response keyed by stage
    const stages = Object.values(PipelineStage);
    const data: Record<string, { items: ContentDocument[]; count: number }> = {};
    for (const stage of stages) {
      data[stage] = { items: [], count: 0 };
    }
    for (const group of results as any[]) {
      data[group._id] = { items: group.items, count: group.count };
    }

    return { data };
  }

  async getPipelineCounts(propertyId: Types.ObjectId) {
    const pipeline = [
      {
        $match: {
          propertyId,
          pipelineStage: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: '$pipelineStage',
          count: { $sum: 1 },
        },
      },
    ];

    const results = await this.contentRepository.aggregate({ pipeline });

    const counts: Record<string, number> = {};
    for (const stage of Object.values(PipelineStage)) {
      counts[stage] = 0;
    }
    for (const group of results as any[]) {
      counts[group._id] = group.count;
    }

    return { data: counts };
  }

  private statusForStage(stage: PipelineStage): ContentStatus {
    const map: Record<PipelineStage, ContentStatus> = {
      [PipelineStage.BRAIN_DUMP]: ContentStatus.DRAFT,
      [PipelineStage.IDEA]: ContentStatus.DRAFT,
      [PipelineStage.DRAFT]: ContentStatus.DRAFT,
      [PipelineStage.NEEDS_REVIEW]: ContentStatus.REVIEW,
      [PipelineStage.APPROVED]: ContentStatus.APPROVED,
      [PipelineStage.SCHEDULED]: ContentStatus.SCHEDULED,
      [PipelineStage.POSTED]: ContentStatus.PUBLISHED,
      [PipelineStage.ARCHIVE]: ContentStatus.PUBLISHED,
    };
    return map[stage];
  }

  async moveContent({
    id,
    propertyId,
    userId,
    data,
  }: {
    id: string;
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
    data: MoveContentDto;
  }) {
    const content = await this.contentRepository.findOne({
      filter: { _id: id, propertyId },
    });

    if (!content) {
      throw new HttpException('Content not found', HttpStatus.NOT_FOUND);
    }

    const updateFields: any = {
      pipelineStage: data.pipelineStage,
      status: this.statusForStage(data.pipelineStage),
      updatedBy: userId,
    };

    if (data.position !== undefined) {
      updateFields.position = data.position;
    }

    // Track approval
    if (data.pipelineStage === PipelineStage.APPROVED) {
      updateFields.approvedBy = userId;
      updateFields.approvedAt = new Date();
    }

    await this.contentRepository.update({
      filter: { _id: id },
      update: { $set: updateFields },
    });

    return { message: `Moved to ${data.pipelineStage}` };
  }

  async createBrainDump({
    data,
    propertyId,
    userId,
  }: {
    data: BrainDumpDto;
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
  }) {
    // Get next position in brain_dump column
    const lastItem = await this.contentRepository.findAll({
      filter: { propertyId, pipelineStage: PipelineStage.BRAIN_DUMP },
      sort: { position: -1 },
      limit: 1,
    });
    const nextPosition = lastItem.length > 0 ? (lastItem[0].position ?? 0) + 1 : 0;

    const content = await this.contentRepository.create({
      title: data.title || data.brief.slice(0, 60),
      brief: data.brief,
      format: data.format,
      platform: data.platform,
      priority: data.priority,
      tags: data.tags ?? [],
      assignedTo: data.assignedTo
        ? new Types.ObjectId(data.assignedTo)
        : undefined,
      propertyId,
      createdBy: userId,
      status: ContentStatus.DRAFT,
      pipelineStage: PipelineStage.BRAIN_DUMP,
      position: nextPosition,
    });

    return { data: { id: content._id }, message: 'Brain dump created' };
  }
}
