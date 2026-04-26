import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { customAlphabet } from 'nanoid';
import { Property } from 'src/property/schemas/property.schema';
import { AuthType } from '../user.types';
var bcrypt = require('bcryptjs');

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, versionKey: false })
export class User {
  @Prop({ enum: AuthType, required: true })
  authType: AuthType;

  @Prop()
  providerId?: string;

  @Prop({ required: true, type: Types.ObjectId, ref: Property.name })
  propertyId: Types.ObjectId;

  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({
    required: true,
    default: () => customAlphabet('0123456789', 10)(),
    unique: true,
  })
  username: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  countryCode: string;

  @Prop({ required: true })
  phone: string;

  @Prop({ type: [{ type: String }], default: [] })
  acls: string[];

  @Prop()
  role: string;

  @Prop()
  password: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.pre('save', function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  this.password = bcrypt.hashSync(this.password, 10);
  next();
});

UserSchema.index({ email: 1, propertyId: 1 }, { unique: true });
