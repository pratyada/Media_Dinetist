import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ContentDocument = HydratedDocument<Content>;

export enum ContentMediaType {
  IMAGE = 'image',
  CAROUSEL = 'carousel',
  REEL = 'reel',
  STORY = 'story',
}

export enum ContentStatus {
  DRAFT = 'draft',
  REVIEW = 'review',
  APPROVED = 'approved',
  SCHEDULED = 'scheduled',
  PUBLISHING = 'publishing',
  PUBLISHED = 'published',
  FAILED = 'failed',
}

export enum ContentFormat {
  REEL = 'reel',
  CAROUSEL = 'carousel',
  STORY = 'story',
  SINGLE_POST = 'single_post',
  THREAD = 'thread',
  POLL = 'poll',
  SCREENSHOT = 'screenshot',
  EMAIL = 'email',
  DM = 'dm',
  WHATSAPP = 'whatsapp',
}

export enum ContentPlatform {
  INSTAGRAM = 'instagram',
  EMAIL = 'email',
  WHATSAPP = 'whatsapp',
}

export enum ContentPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum PipelineStage {
  BRAIN_DUMP = 'brain_dump',
  IDEA = 'idea',
  DRAFT = 'draft',
  NEEDS_REVIEW = 'needs_review',
  APPROVED = 'approved',
  SCHEDULED = 'scheduled',
  POSTED = 'posted',
  ARCHIVE = 'archive',
}

@Schema({ timestamps: true, versionKey: false })
export class Content {
  @Prop({ type: Types.ObjectId, required: true })
  propertyId: Types.ObjectId;

  @Prop({ type: Types.ObjectId })
  socialAccountId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop()
  caption: string;

  @Prop({ type: [String], default: [] })
  hashtags: string[];

  @Prop({ enum: ContentMediaType, default: ContentMediaType.IMAGE })
  mediaType: ContentMediaType;

  @Prop({ type: [Types.ObjectId], default: [] })
  mediaAssets: Types.ObjectId[];

  @Prop({ required: true, enum: ContentStatus, default: ContentStatus.DRAFT })
  status: ContentStatus;

  @Prop()
  scheduledAt: Date;

  @Prop()
  publishedAt: Date;

  @Prop({ type: Object })
  publishResult: Record<string, any>;

  @Prop()
  igMediaId: string;

  @Prop({ type: Types.ObjectId, required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId })
  approvedBy: Types.ObjectId;

  @Prop()
  approvedAt: Date;

  @Prop()
  notes: string;

  @Prop({ default: false })
  aiGenerated: boolean;

  @Prop()
  aiPrompt: string;

  @Prop({ type: Types.ObjectId })
  updatedBy: Types.ObjectId;

  // Pipeline fields
  @Prop({ enum: ContentFormat })
  format: ContentFormat;

  @Prop({ enum: ContentPlatform, default: ContentPlatform.INSTAGRAM })
  platform: ContentPlatform;

  @Prop({ enum: ContentPriority })
  priority: ContentPriority;

  @Prop({ enum: PipelineStage })
  pipelineStage: PipelineStage;

  @Prop({ type: Types.ObjectId })
  assignedTo: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ type: Number, default: 0 })
  position: number;

  @Prop()
  brief: string;

  @Prop({ type: Object })
  aiSuggestions: Record<string, any>;

  @Prop({ type: Types.ObjectId })
  parentIdeaId: Types.ObjectId;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const ContentSchema = SchemaFactory.createForClass(Content);

// Indexes for query performance
ContentSchema.index({ propertyId: 1, status: 1 });
ContentSchema.index({ propertyId: 1, scheduledAt: 1 });
ContentSchema.index({ propertyId: 1, socialAccountId: 1, createdAt: -1 });
ContentSchema.index({ propertyId: 1, pipelineStage: 1, position: 1 });
ContentSchema.index({ propertyId: 1, format: 1 });
ContentSchema.index({ propertyId: 1, platform: 1 });
