import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

export type MailLinkDocument = Document & MailLink;

@Schema({ timestamps: true, versionKey: false })
export class MailLink {
  @Prop({ type: Types.ObjectId, required: true })
  mailId: Types.ObjectId;

  @Prop({ required: true })
  link: string;

  @Prop({})
  agent: string;

  @Prop({})
  acceptedFormats: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const MailLinkSchema = SchemaFactory.createForClass(MailLink);
