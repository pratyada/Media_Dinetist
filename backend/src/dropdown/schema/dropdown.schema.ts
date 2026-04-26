import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type DropdownDocument = HydratedDocument<Dropdown>;

@Schema({ timestamps: true, versionKey: false })
export class Dropdown {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  type: string;

  @Prop({ type: Types.ObjectId })
  parentType?: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId })
  propertyId: Types.ObjectId;
}

export const DropdownSchema = SchemaFactory.createForClass(Dropdown);
