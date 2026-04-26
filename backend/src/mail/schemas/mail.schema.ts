import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { Template } from 'src/template/schemas/template.schema';
import { MailStatus } from '../mail.types';

export type MailDocument = Document & Mail;

@Schema({ timestamps: true, versionKey: false })
export class Mail {
  @Prop({ required: true })
  from: string;

  @Prop({ required: true })
  to: string;

  @Prop({ type: Object })
  data: Record<string, any>;

  @Prop({ type: Types.ObjectId })
  customerId?: Types.ObjectId;

  @Prop({ required: true })
  tag: string;

  @Prop()
  messageId?: string;

  @Prop({ type: Types.ObjectId })
  userId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true })
  propertyId: Types.ObjectId;

  @Prop({ ref: Template.name, type: Types.ObjectId })
  templateId?: Types.ObjectId;

  @Prop({ enum: MailStatus, default: MailStatus.PENDING })
  status?: MailStatus;

  @Prop({ default: 0 })
  openCount: number;

  @Prop()
  openedAt?: Date;

  @Prop({ default: 0 })
  clickCount: number;

  @Prop()
  clickedAt?: Date;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const MailSchema = SchemaFactory.createForClass(Mail);
