import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as Joi from 'joi';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { PropertyModule } from './property/property.module';
import { UserModule } from './user/user.module';
import { CommandModule } from 'nestjs-command';
import { TokenModule } from './token/token.module';
import { CustomerModule } from './customer/customer.module';
import { DropdownModule } from './dropdown/dropdown.module';
import { TemplateModule } from './template/template.module';
import { SocialAccountModule } from './social-account/social-account.module';
import { AssetModule } from './asset/asset.module';
import { ContentModule } from './content/content.module';
import { ContentBrainModule } from './content-brain/content-brain.module';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get('MONGO_URI'),
      }),
    }),
    ConfigModule.forRoot({
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test', 'provision')
          .default('development'),
        PORT: Joi.number().default(8001),
        MONGO_URI: Joi.string().required(),
        SALT_ROUNDS: Joi.number().required(),
        JWT_SECRET: Joi.string().required(),
        REDIS_HOST: Joi.string().required(),
        REDIS_PORT: Joi.string().required(),
        FACEBOOK_APP_ID: Joi.string().optional().default(''),
        FACEBOOK_APP_SECRET: Joi.string().optional().default(''),
        FACEBOOK_REDIRECT_URI: Joi.string().optional().default(''),
        ANTHROPIC_API_KEY: Joi.string().optional().default(''),
        OPENAI_API_KEY: Joi.string().optional().default(''),
        AWS_ACCESS_KEY: Joi.string().optional().default(''),
        AWS_SECRET_KEY: Joi.string().optional().default(''),
        AWS_REGION: Joi.string().optional().default('ap-south-1'),
        AWS_STORAGE_BUCKET: Joi.string().optional().default('dinetist-media'),
        EMAIL_USERNAME: Joi.string().optional().default(''),
      }),
      isGlobal: true,
      validationOptions: {
        abortEarly: true,
      },
    }),
    UserModule,
    PropertyModule,
    AuthModule,
    CommandModule,
    TokenModule,
    CustomerModule,
    DropdownModule,
    TemplateModule,
    SocialAccountModule,
    AssetModule,
    ContentModule,
    ContentBrainModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
