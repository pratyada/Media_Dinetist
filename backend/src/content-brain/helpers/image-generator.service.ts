import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { Types } from 'mongoose';
import { S3Service } from 'src/utils/s3/s3.service';
import { AssetRepository } from 'src/asset/repositories/asset.repository';
import {
  AssetCategory,
  AssetSource,
  AssetType,
} from 'src/asset/schemas/asset.schema';
import { ContentRepository } from 'src/content/repositories/content.repository';
import { ImageQuality, ImageSize } from '../dto/generate-image.dto';

export interface GenerateImageParams {
  prompt: string;
  quality?: ImageQuality;
  size?: ImageSize;
  propertyId: Types.ObjectId;
  userId: Types.ObjectId;
  contentId?: string;
  category?: string;
}

@Injectable()
export class ImageGeneratorService {
  private client: OpenAI;

  constructor(
    private readonly configService: ConfigService,
    private readonly s3Service: S3Service,
    private readonly assetRepository: AssetRepository,
    private readonly contentRepository: ContentRepository,
  ) {
    const apiKey = this.configService.get('OPENAI_API_KEY');
    if (apiKey) {
      this.client = new OpenAI({ apiKey });
    }
  }

  async generateImage(params: GenerateImageParams) {
    if (!this.client) {
      throw new HttpException(
        'OpenAI API key not configured',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const {
      prompt,
      quality = ImageQuality.LOW,
      size = ImageSize.SQUARE,
      propertyId,
      userId,
      contentId,
      category,
    } = params;

    // Call GPT Image API
    const response = await this.client.images.generate({
      model: 'gpt-image-1',
      prompt,
      n: 1,
      size: size as '1024x1024' | '1024x1536' | '1536x1024',
      quality: quality as 'low' | 'medium' | 'high',
    });

    const imageData = response.data?.[0];
    if (!imageData?.b64_json) {
      throw new HttpException(
        'Image generation failed — no data returned',
        HttpStatus.BAD_GATEWAY,
      );
    }

    // Convert base64 to buffer
    const buffer = Buffer.from(imageData.b64_json, 'base64');
    const filename = `ai-${Date.now()}.png`;

    // Upload to S3
    const location = `assets/${propertyId}`;
    const uploadResult = await this.s3Service.uploadFileToS3({
      file: {
        buffer,
        originalname: filename,
        mimetype: 'image/png',
      },
      location,
    });

    // Save as asset in DB
    const asset = await this.assetRepository.create({
      propertyId,
      name: filename,
      s3Key: uploadResult.key,
      mimeType: 'image/png',
      fileSize: buffer.length,
      type: AssetType.IMAGE,
      source: AssetSource.AI_GENERATED,
      tags: ['ai-generated', 'gpt-image'],
      category: (category as AssetCategory) ?? AssetCategory.OTHER,
      metadata: {
        prompt,
        model: 'gpt-image-1',
        quality,
        size,
      },
      uploadedBy: userId,
    });

    // If contentId provided, attach asset to that content piece
    if (contentId) {
      await this.contentRepository.update({
        filter: { _id: contentId, propertyId },
        update: {
          $addToSet: { mediaAssets: asset._id },
        },
      });
    }

    return {
      asset,
      prompt,
      model: 'gpt-image-1',
      quality,
      size,
    };
  }
}
