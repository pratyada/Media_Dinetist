import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';
import { nanoid } from 'nanoid';
import { ValidatedConfigService } from 'src/utils/types';

@Injectable()
export class S3Service {
  private s3Client: S3Client;
  constructor(private configService: ValidatedConfigService) {
    this.s3Client = new S3Client({
      credentials: {
        accessKeyId: this.configService.get('AWS_ACCESS_KEY'),
        secretAccessKey: this.configService.get('AWS_SECRET_KEY'),
      },
      region: this.configService.get('AWS_REGION'),
    });
  }
  async uploadFileToS3(params: {
    file: Partial<Express.Multer.File>;
    location: string;
    isPublic?: boolean;
  }) {
    const { file, location, isPublic } = params;
    const updatedFilename = `${nanoid()}-${file.originalname}`;
    const updatedKey = `${location}/${updatedFilename}`;

    await this.s3Client.send(
      new PutObjectCommand({
        Body: file.buffer,
        Key: updatedKey,
        Bucket: this.configService.get('AWS_STORAGE_BUCKET'),
        ACL: isPublic ? 'public-read' : undefined,
        ContentType: file.mimetype,
      }),
    );

    return {
      filename: updatedFilename,
      key: updatedKey,
    };
  }

  async deleteFileFromS3(params: { key: string; bucket?: string }) {
    const { key, bucket = this.configService.get('AWS_STORAGE_BUCKET') } =
      params;

    await this.s3Client.send(
      new DeleteObjectCommand({
        Key: key,
        Bucket: bucket,
      }),
    );
  }

  async getS3Link(params: {
    key: string;
    expiresIn?: number;
    bucket?: string;
    command?: 'get' | 'put';
  }) {
    const {
      key,
      expiresIn = 7 * 24 * 60 * 60,
      bucket = this.configService.get('AWS_STORAGE_BUCKET'),
    } = params;

    return await getSignedUrl(
      this.s3Client,
      params.command === 'put'
        ? new PutObjectCommand({
            Bucket: bucket,
            Key: key,
          })
        : new GetObjectCommand({
            Bucket: bucket,
            Key: key,
          }),
      {
        expiresIn: expiresIn,
      },
    );
  }

  getPublicUrl(params: { key: string; bucket?: string }) {
    const { bucket = this.configService.get('AWS_STORAGE_BUCKET'), key } =
      params;

    return `https://${bucket}.s3.amazonaws.com/${key}`;
  }

  async copyFile(params: {
    key: string;
    sourceBucket?: string;
    destinationBucket?: string;
    location: string;
    isPublic?: boolean;
  }) {
    const {
      key,
      sourceBucket = this.configService.get('AWS_STORAGE_BUCKET'),
      destinationBucket = this.configService.get('AWS_STORAGE_BUCKET'),
      location,
      isPublic,
    } = params;

    const fileName =
      nanoid(4) + '-' + key.split('/')[key.split('/').length - 1];
    const newKey = `${location}/${fileName}`;

    await this.s3Client.send(
      new CopyObjectCommand({
        Bucket: destinationBucket,
        CopySource: `${sourceBucket}/${key}`,
        Key: newKey,
        ACL: isPublic ? 'public-read' : undefined,
      }),
    );

    return {
      fileName,
      key: newKey,
    };
  }

  async getFileContent(params: { key: string; bucket?: string }) {
    const { key, bucket = this.configService.get('AWS_STORAGE_BUCKET') } =
      params;

    return await this.s3Client.send(
      new GetObjectCommand({
        Key: key,
        Bucket: bucket,
      }),
    );
  }
}
