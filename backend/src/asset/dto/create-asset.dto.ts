import { IsArray, IsEnum, IsOptional, IsString } from 'class-validator';
import { AssetCategory } from '../schemas/asset.schema';

export class UpdateAssetDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsEnum(AssetCategory)
  category?: AssetCategory;
}

export class SyncDriveDto {
  @IsString()
  folderId: string;

  @IsOptional()
  @IsEnum(AssetCategory)
  category?: AssetCategory;
}
