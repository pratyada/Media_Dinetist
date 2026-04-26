import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CustomerDocument = HydratedDocument<Customer>;

@Schema({ timestamps: true, versionKey: false })
export class Customer {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  email: string;

  @Prop()
  phoneNo: string;

  @Prop()
  city: string;

  @Prop()
  state: string;

  @Prop()
  country: string;

  @Prop()
  gstin: string;

  @Prop({ require: true })
  category: string[];

  @Prop({ type: Date })
  unsubscribeDate: Date;

  @Prop({ required: true, type: Types.ObjectId })
  createdBy: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId })
  modifiedBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId })
  propertyId?: Types.ObjectId;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);
