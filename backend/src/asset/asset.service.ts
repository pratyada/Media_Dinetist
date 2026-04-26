import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Types, FilterQuery } from 'mongoose';
import { AssetRepository } from './repositories/asset.repository';
import { AssetCategory, AssetDocument, AssetSource, AssetType } from './schemas/asset.schema';
import { ListAssetDto } from './dto/list-asset.dto';
import { UpdateAssetDto } from './dto/create-asset.dto';
import { S3Service } from 'src/utils/s3/s3.service';

@Injectable()
export class AssetService {
  constructor(
    private readonly assetRepository: AssetRepository,
    private readonly s3Service: S3Service,
  ) {}

  async uploadFile({
    file,
    propertyId,
    userId,
    category,
    tags,
  }: {
    file: Express.Multer.File;
    propertyId: Types.ObjectId;
    userId: Types.ObjectId;
    category?: string;
    tags?: string[];
  }) {
    const location = `assets/${propertyId}`;
    const uploadResult = await this.s3Service.uploadFileToS3({
      file,
      location,
    });

    const type = file.mimetype.startsWith('video/')
      ? AssetType.VIDEO
      : file.mimetype.startsWith('image/')
        ? AssetType.IMAGE
        : AssetType.DOCUMENT;

    const asset = await this.assetRepository.create({
      propertyId,
      name: file.originalname,
      s3Key: uploadResult.key,
      mimeType: file.mimetype,
      fileSize: file.size,
      type,
      source: AssetSource.UPLOAD,
      tags: tags ?? [],
      category: (category as AssetCategory) ?? AssetCategory.OTHER,
      uploadedBy: userId,
    });

    return asset;
  }

  async listAssets({
    propertyId,
    options,
  }: {
    propertyId: Types.ObjectId;
    options: ListAssetDto;
  }) {
    const filter: FilterQuery<AssetDocument> = { propertyId };

    if (options.type) filter.type = options.type;
    if (options.category) filter.category = options.category;
    if (options.search) {
      filter.name = { $regex: options.search, $options: 'i' };
    }

    const page = options.page ?? 1;
    const limit = options.limit ?? 20;

    const [data, total] = await Promise.all([
      this.assetRepository.findAll({
        filter,
        sort: { createdAt: -1 },
        skip: (page - 1) * limit,
        limit,
      }),
      this.assetRepository.count({ filter }),
    ]);

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async getAsset(id: string, propertyId: Types.ObjectId) {
    const asset = await this.assetRepository.findOne({
      filter: { _id: id, propertyId },
    });

    if (!asset) {
      throw new HttpException('Asset not found', HttpStatus.NOT_FOUND);
    }

    return asset;
  }

  async updateAsset({
    id,
    propertyId,
    data,
  }: {
    id: string;
    propertyId: Types.ObjectId;
    data: UpdateAssetDto;
  }) {
    const asset = await this.assetRepository.findOne({
      filter: { _id: id, propertyId },
    });

    if (!asset) {
      throw new HttpException('Asset not found', HttpStatus.NOT_FOUND);
    }

    await this.assetRepository.update({
      filter: { _id: id },
      update: { $set: data },
    });

    return { message: 'Asset updated' };
  }

  async deleteAsset(id: string, propertyId: Types.ObjectId) {
    const asset = await this.assetRepository.findOne({
      filter: { _id: id, propertyId },
    });

    if (!asset) {
      throw new HttpException('Asset not found', HttpStatus.NOT_FOUND);
    }

    await this.s3Service.deleteFileFromS3({ key: asset.s3Key });
    await this.assetRepository.remove({ filter: { _id: id } });

    return { message: 'Asset deleted' };
  }
}
