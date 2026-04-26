import { Module } from '@nestjs/common';
import { ValidatedConfigService } from 'src/utils/types';
import { S3Service } from './s3.service';

@Module({
  providers: [ValidatedConfigService, S3Service],
  exports: [S3Service],
})
export class S3Module {}
