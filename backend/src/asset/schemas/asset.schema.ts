import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AssetDocument = HydratedDocument<Asset>;

export enum AssetType {
  IMAGE = 'image',
  VIDEO = 'video',
  DOCUMENT = 'document',
}

export enum AssetSource {
  UPLOAD = 'upload',
  GOOGLE_DRIVE = 'google_drive',
  AI_GENERATED = 'ai_generated',
}

export enum AssetCategory {
  PROPERTY = 'property',
  FOOD = 'food',
  ROOM = 'room',
  EVENT = 'event',
  AMENITY = 'amenity',
  OTHER = 'other',
}

@Schema({ timestamps: true, versionKey: false })
export class Asset {
  @Prop({ type: Types.ObjectId, required: true })
  propertyId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  s3Key: string;

  @Prop()
  s3Url: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop()
  fileSize: number;

  @Prop({ required: true, enum: AssetType })
  type: AssetType;

  @Prop({ required: true, enum: AssetSource, default: AssetSource.UPLOAD })
  source: AssetSource;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ enum: AssetCategory, default: AssetCategory.OTHER })
  category: AssetCategory;

  @Prop()
  driveFileId: string;

  @Prop()
  driveFolderId: string;

  @Prop({ type: Object })
  metadata: Record<string, any>;

  @Prop({ type: Types.ObjectId, required: true })
  uploadedBy: Types.ObjectId;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const AssetSchema = SchemaFactory.createForClass(Asset);

AssetSchema.index({ propertyId: 1, type: 1, category: 1 });
AssetSchema.index({ propertyId: 1, createdAt: -1 });
