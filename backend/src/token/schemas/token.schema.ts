import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { customAlphabet } from 'nanoid';
import { TokenType } from '../token.type';
import { HydratedDocument } from 'mongoose';

export type TokenDocument = HydratedDocument<Token>;

@Schema({ timestamps: true, versionKey: false })
export class Token {
  @Prop({ default: () => `HCRM${customAlphabet('0123456789')(10)}` })
  token: string;

  @Prop({ enum: TokenType, required: true })
  type: TokenType;

  @Prop({ type: Object })
  data: Record<string, any>;

  @Prop()
  expiry?: Date;
}

export const TokenSchema = SchemaFactory.createForClass(Token);
