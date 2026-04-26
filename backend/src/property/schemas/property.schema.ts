import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PropertyDocument = HydratedDocument<Property>;

@Schema({ timestamps: true, versionKey: false })
export class Property {
  @Prop({
    required: true,
    unique: true,
  })
  slug: string;

  @Prop({
    required: true,
  })
  name: string;

  @Prop({
    required: true,
  })
  country: string;

  @Prop({
    required: true,
  })
  state: string;

  @Prop({
    required: true,
  })
  city: string;

  @Prop()
  latitude: string;

  @Prop()
  longitude: string;

  @Prop({ required: true })
  countryCode: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ required: true })
  email: string;

  @Prop({})
  marketingEmails?: string[];

  @Prop({ required: true })
  address: string;

  @Prop({ required: false })
  logo: string;

  @Prop({})
  bankAccountName: string;

  @Prop({})
  bankAccountNo: string;

  @Prop({})
  bankAccountIfsc: string;

  @Prop({})
  bankAccountType: string;

  @Prop({})
  accountPan: string;

  @Prop({})
  gstin: string;

  @Prop({})
  companyLogo?: string;
}

export const PropertySchema = SchemaFactory.createForClass(Property);
