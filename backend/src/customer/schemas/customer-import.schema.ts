import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CustomerImportDocument = HydratedDocument<CustomerImport>;

@Schema({ timestamps: true, versionKey: false })
export class CustomerImport {
  @Prop({ required: true, type: String })
  status: string;

  @Prop({ type: JSON })
  stats?: Record<string, string>;

  @Prop({ type: JSON })
  logs?: Record<string, string[]>;

  @Prop({ required: true, type: Types.ObjectId })
  createdBy: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId })
  propertyId: Types.ObjectId;
}

export const CustomerImportSchema =
  SchemaFactory.createForClass(CustomerImport);
