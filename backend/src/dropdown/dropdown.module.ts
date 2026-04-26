import { Module } from '@nestjs/common';
import { DropdownService } from './dropdown.service';
import { DropdownController } from './dropdown.controller';
import { DropdownRepository } from './repositories/dropdown.repository';
import { Mongoose } from 'mongoose';
import { MongooseModule } from '@nestjs/mongoose';
import { Dropdown, DropdownSchema } from './schema/dropdown.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Dropdown.name, schema: DropdownSchema },
    ]),
  ],
  controllers: [DropdownController],
  providers: [DropdownService, DropdownRepository],
  exports: [
    DropdownRepository,
    DropdownService,
    MongooseModule.forFeature([
      { name: Dropdown.name, schema: DropdownSchema },
    ]),
  ],
})
export class DropdownModule {}
