import { Module } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CustomerController } from './customer.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Customer, CustomerSchema } from './schemas/customer.schema';
import { CustomerRepository } from './repositories/customer.repository';
import { S3Module } from 'src/utils/s3/s3.module';
import { QueueModules } from 'src/utils/constants';
import { ImportContactProvider } from './import-contact.processor';
import { BullModule } from '@nestjs/bull';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ValidatedConfigService } from 'src/utils/types';
import { CustomerImportRepository } from './repositories/customer-import.repository';
import {
  CustomerImport,
  CustomerImportSchema,
} from './schemas/customer-import.schema';
import { DropdownModule } from 'src/dropdown/dropdown.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ValidatedConfigService) => ({
        redis: {
          host: configService.get('REDIS_HOST'),
          port: +configService.get('REDIS_PORT'),
        },
        defaultJobOptions: {
          delay: 85,
          removeOnComplete: 5000,
        },
      }),
    }),
    MongooseModule.forFeature([
      { name: Customer.name, schema: CustomerSchema },
    ]),
    MongooseModule.forFeature([
      { name: CustomerImport.name, schema: CustomerImportSchema },
    ]),
    S3Module,
    QueueModules.IMPORT_CONTACT,
    DropdownModule,
  ],
  controllers: [CustomerController],
  providers: [
    CustomerService,
    CustomerRepository,
    ImportContactProvider,
    CustomerImportRepository,
  ],
  exports: [CustomerService, CustomerRepository, CustomerImportRepository],
})
export class CustomerModule {}
