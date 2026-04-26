import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { S3Module } from 'src/utils/s3/s3.module';
import { PropertyCommand } from './property.command';
import { PropertyController } from './property.controller';
import { PropertyService } from './property.service';
import { PropertyRepository } from './repositories/property.repository';
import { Property, PropertySchema } from './schemas/property.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Property.name, schema: PropertySchema },
    ]),
    S3Module,
  ],
  controllers: [PropertyController],
  providers: [PropertyService, PropertyCommand, PropertyRepository],
  exports: [PropertyService, PropertyCommand, PropertyRepository],
})
export class PropertyModule {}
