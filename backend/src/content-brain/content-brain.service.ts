import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Types } from 'mongoose';
import { ContentRepository } from 'src/content/repositories/content.repository';
import {
  ContentStatus,
  PipelineStage,
  ContentFormat,
  ContentPlatform,
  ContentPriority,
} from 'src/content/schemas/content.schema';
import { IdeaGeneratorService, ContentIdea } from './helpers/idea-generator.service';
import { AutoDrafterService } from './helpers/auto-drafter.service';
import { BrainDumpProcessorService } from './helpers/brain-dump-processor.service';
import { ImageGeneratorService } from './helpers/image-generator.service';
import { GenerateIdeasDto, AutoDraftDto, ProcessBrainDumpDto } from './dto/generate-ideas.dto';
import { GenerateImageDto } from './dto/generate-image.dto';

@Injectable()
export class ContentBrainService {
  constructor(
    private readonly contentRepository: ContentRepository,
    private readonly ideaGenerator: IdeaGeneratorService,
    private readonly autoDrafter: AutoDrafterService,
    private readonly brainDumpProcessor: BrainDumpProcessorService,
    private readonly imageGenerator: ImageGeneratorService,
  ) {}

  async generateIdeas({
    propertyId,
    userId,
    data,
  }: {
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
    data: GenerateIdeasDto;
  }) {
    const ideas = await this.ideaGenerator.generateIdeas({
      propertyId,
      socialAccountId: data.socialAccountId,
      context: data.context,
      platform: data.platform,
      preferredFormat: data.preferredFormat,
    });

    // Create content entries for each idea in the "idea" pipeline stage
    const created = [];
    for (const idea of ideas) {
      const content = await this.contentRepository.create({
        title: idea.title,
        brief: idea.brief,
        format: this.parseFormat(idea.format),
        platform: this.parsePlatform(idea.platform),
        priority: this.parsePriority(idea.priority),
        tags: idea.tags || [],
        caption: idea.suggestedCaption,
        hashtags: idea.suggestedHashtags || [],
        aiGenerated: true,
        aiPrompt: `Auto-generated idea: ${idea.reasoning}`,
        aiSuggestions: {
          bestPostingTime: idea.bestPostingTime,
          reasoning: idea.reasoning,
        },
        propertyId,
        createdBy: userId,
        status: ContentStatus.DRAFT,
        pipelineStage: PipelineStage.IDEA,
        position: created.length,
        socialAccountId: data.socialAccountId
          ? new Types.ObjectId(data.socialAccountId)
          : undefined,
      });
      created.push({ id: content._id, title: idea.title });
    }

    return {
      data: { ideas: created, count: created.length },
      message: `Generated ${created.length} content ideas`,
    };
  }

  async autoDraft({
    propertyId,
    userId,
    data,
  }: {
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
    data: AutoDraftDto;
  }) {
    const content = await this.contentRepository.findOne({
      filter: { _id: data.ideaId, propertyId },
    });

    if (!content) {
      throw new HttpException('Content not found', HttpStatus.NOT_FOUND);
    }

    const draft = await this.autoDrafter.generateDraft({
      propertyId,
      title: content.title,
      brief: (content as any).brief || content.caption || content.title,
      format: (content as any).format,
      socialAccountId: data.socialAccountId,
      additionalContext: data.additionalContext,
    });

    // Update the content with the draft
    await this.contentRepository.update({
      filter: { _id: data.ideaId },
      update: {
        $set: {
          caption: draft.caption,
          hashtags: draft.hashtags,
          format: this.parseFormat(draft.format),
          mediaType: draft.mediaType,
          tags: [...new Set([...((content as any).tags || []), ...draft.tags])],
          aiGenerated: true,
          aiSuggestions: {
            ...((content as any).aiSuggestions || {}),
            mediaSuggestions: draft.mediaSuggestions,
            bestPostingTime: draft.bestPostingTime,
            alternativeCaptions: draft.alternativeCaptions,
          },
          pipelineStage: PipelineStage.DRAFT,
          updatedBy: userId,
        },
      },
    });

    return {
      data: {
        id: data.ideaId,
        caption: draft.caption,
        hashtags: draft.hashtags,
        mediaSuggestions: draft.mediaSuggestions,
        alternativeCaptions: draft.alternativeCaptions,
        bestPostingTime: draft.bestPostingTime,
      },
      message: 'Draft generated and moved to Drafts',
    };
  }

  async processBrainDump({
    propertyId,
    userId,
    data,
  }: {
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
    data: ProcessBrainDumpDto;
  }) {
    const ideas = await this.brainDumpProcessor.processBrainDump({
      propertyId,
      text: data.text,
      socialAccountId: data.socialAccountId,
    });

    const created = [];
    for (const idea of ideas) {
      const content = await this.contentRepository.create({
        title: idea.title,
        brief: idea.brief,
        format: this.parseFormat(idea.format),
        platform: this.parsePlatform(idea.platform),
        priority: this.parsePriority(idea.priority),
        tags: idea.tags || [],
        aiGenerated: true,
        propertyId,
        createdBy: userId,
        status: ContentStatus.DRAFT,
        pipelineStage: PipelineStage.IDEA,
        position: created.length,
        socialAccountId: data.socialAccountId
          ? new Types.ObjectId(data.socialAccountId)
          : undefined,
      });
      created.push({ id: content._id, title: idea.title });
    }

    return {
      data: { ideas: created, count: created.length },
      message: `Processed brain dump into ${created.length} ideas`,
    };
  }

  async getSuggestions(propertyId: Types.ObjectId) {
    const suggestions: string[] = [];

    // Check format gaps
    const formatCounts = await this.contentRepository.aggregate({
      pipeline: [
        {
          $match: {
            propertyId,
            status: ContentStatus.PUBLISHED,
            publishedAt: { $gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
          },
        },
        { $group: { _id: '$format', count: { $sum: 1 } } },
      ],
    });

    const formatMap: Record<string, number> = {};
    for (const f of formatCounts as any[]) {
      formatMap[f._id] = f.count;
    }

    if (!formatMap['reel'] || formatMap['reel'] === 0) {
      suggestions.push("You haven't posted a Reel in the last 2 weeks. Reels get 2x more reach than static posts.");
    }
    if (!formatMap['carousel'] || formatMap['carousel'] === 0) {
      suggestions.push("No Carousels recently. Carousel posts get the highest save rate — great for tips and room showcases.");
    }
    if (!formatMap['story'] || formatMap['story'] === 0) {
      suggestions.push("Stories keep you top-of-mind. Consider daily BTS or guest experience stories.");
    }

    // Check overall frequency
    const totalPublished = await this.contentRepository.count({
      filter: {
        propertyId,
        status: ContentStatus.PUBLISHED,
        publishedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    });

    if (totalPublished < 3) {
      suggestions.push(`Only ${totalPublished} posts this week. Aim for 4-5 posts/week for consistent growth.`);
    }

    // Check pipeline bottlenecks
    const reviewCount = await this.contentRepository.count({
      filter: { propertyId, pipelineStage: PipelineStage.NEEDS_REVIEW },
    });

    if (reviewCount > 3) {
      suggestions.push(`${reviewCount} posts waiting for review. Clear the review queue to keep content flowing.`);
    }

    const draftCount = await this.contentRepository.count({
      filter: { propertyId, pipelineStage: PipelineStage.DRAFT },
    });

    if (draftCount > 5) {
      suggestions.push(`${draftCount} drafts piling up. Submit them for review or archive stale ideas.`);
    }

    // Check brain dumps
    const brainDumpCount = await this.contentRepository.count({
      filter: { propertyId, pipelineStage: PipelineStage.BRAIN_DUMP },
    });

    if (brainDumpCount > 3) {
      suggestions.push(`${brainDumpCount} brain dumps unprocessed. Use "Process Brain Dump" to turn them into actionable ideas.`);
    }

    if (suggestions.length === 0) {
      suggestions.push("Looking good! Your content pipeline is healthy. Keep the momentum going.");
    }

    return { data: suggestions };
  }

  async generateImage({
    propertyId,
    userId,
    data,
  }: {
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
    data: GenerateImageDto;
  }) {
    const result = await this.imageGenerator.generateImage({
      prompt: data.prompt,
      quality: data.quality,
      size: data.size,
      propertyId,
      userId,
      contentId: data.contentId,
      category: data.category,
    });

    return {
      data: {
        assetId: result.asset._id,
        s3Key: result.asset.s3Key,
        prompt: result.prompt,
        model: result.model,
        quality: result.quality,
        size: result.size,
        attachedToContent: !!data.contentId,
      },
      message: 'Image generated and saved to asset library',
    };
  }

  private parseFormat(format: string): ContentFormat | undefined {
    const map: Record<string, ContentFormat> = {
      reel: ContentFormat.REEL,
      carousel: ContentFormat.CAROUSEL,
      story: ContentFormat.STORY,
      single_post: ContentFormat.SINGLE_POST,
      thread: ContentFormat.THREAD,
      poll: ContentFormat.POLL,
      screenshot: ContentFormat.SCREENSHOT,
      email: ContentFormat.EMAIL,
      dm: ContentFormat.DM,
      whatsapp: ContentFormat.WHATSAPP,
    };
    return map[format?.toLowerCase()] || undefined;
  }

  private parsePlatform(platform: string): ContentPlatform {
    const map: Record<string, ContentPlatform> = {
      instagram: ContentPlatform.INSTAGRAM,
      email: ContentPlatform.EMAIL,
      whatsapp: ContentPlatform.WHATSAPP,
    };
    return map[platform?.toLowerCase()] || ContentPlatform.INSTAGRAM;
  }

  private parsePriority(priority: string): ContentPriority | undefined {
    const map: Record<string, ContentPriority> = {
      low: ContentPriority.LOW,
      medium: ContentPriority.MEDIUM,
      high: ContentPriority.HIGH,
      urgent: ContentPriority.URGENT,
    };
    return map[priority?.toLowerCase()] || undefined;
  }
}
