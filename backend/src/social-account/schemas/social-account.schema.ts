import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type SocialAccountDocument = HydratedDocument<SocialAccount>;

export enum SocialPlatform {
  INSTAGRAM = 'instagram',
}

export enum SocialAccountStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  DISCONNECTED = 'disconnected',
}

@Schema({ timestamps: true, versionKey: false })
export class SocialAccount {
  @Prop({ type: Types.ObjectId, required: true })
  propertyId: Types.ObjectId;

  @Prop({ required: true, enum: SocialPlatform })
  platform: SocialPlatform;

  @Prop({ required: true })
  accountName: string;

  @Prop({ required: true })
  accountId: string;

  @Prop({ required: true })
  accessToken: string;

  @Prop()
  tokenExpiresAt: Date;

  @Prop()
  tokenRefreshedAt: Date;

  @Prop()
  pageId: string;

  @Prop()
  pageAccessToken: string;

  @Prop({ required: true, enum: SocialAccountStatus, default: SocialAccountStatus.ACTIVE })
  status: SocialAccountStatus;

  // ── Brand Configuration (per-account content identity) ──
  @Prop()
  label: string; // e.g. "Cafe", "Banquet", "Hotel" — internal display name

  @Prop()
  description: string; // what this account is about, used as AI context

  @Prop()
  tone: string; // e.g. "warm & cozy", "luxurious", "fun & casual"

  @Prop()
  theme: string; // e.g. "minimalist", "vibrant", "earthy"

  @Prop()
  contentTemplate: string; // preferred caption structure/style

  @Prop()
  targetAudience: string; // e.g. "couples 25-40", "families", "corporate"

  @Prop({ type: [String], default: [] })
  defaultHashtags: string[]; // hashtags to always include

  @Prop()
  brandVoice: string; // detailed brand voice guidelines

  @Prop({ type: Types.ObjectId, required: true })
  connectedBy: Types.ObjectId;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const SocialAccountSchema = SchemaFactory.createForClass(SocialAccount);

SocialAccountSchema.index({ propertyId: 1, platform: 1 });
SocialAccountSchema.index({ status: 1, tokenExpiresAt: 1 });
