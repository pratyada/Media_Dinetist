import { Module } from '@nestjs/common';
import { TemplateService } from './template.service';
import { TemplateController } from './template.controller';
import { S3Module } from 'src/utils/s3/s3.module';
import { TemplateRepository } from './repositories/template.repository';
import { MongooseModule } from '@nestjs/mongoose';
import { Template, TemplateSchema } from './schemas/template.schema';
import { TemplateConsumer } from './template.processor';
import { QueueModules } from 'src/utils/constants';
import { CustomerModule } from 'src/customer/customer.module';
import { MailModule } from 'src/mail/mail.module';
import { ValidatedConfigService } from 'src/utils/types';
import { PropertyModule } from 'src/property/property.module';

@Module({
  imports: [
    S3Module,
    MongooseModule.forFeature([
      { name: Template.name, schema: TemplateSchema },
    ]),
    QueueModules.TEMPLATE,
    QueueModules.EMAIL,
    CustomerModule,
    MailModule,
    PropertyModule,
  ],
  controllers: [TemplateController],
  providers: [
    TemplateService,
    TemplateRepository,
    TemplateConsumer,
    ValidatedConfigService,
  ],
  exports: [TemplateRepository, TemplateService],
})
export class TemplateModule {}
