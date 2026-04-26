import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AclGuard } from 'src/auth/acl.guard';
import { ACL } from 'src/utils/decorators/acl.decorator';
import { ACL_KEY } from 'src/utils/constants';
import { IRequestWithUser } from 'src/utils/types';
import { AssetService } from './asset.service';
import { ListAssetDto } from './dto/list-asset.dto';
import { UpdateAssetDto } from './dto/create-asset.dto';

const ASSET_FILE_SIZE_LIMIT = 50 * 1024 * 1024; // 50MB for videos

@Controller('asset')
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @ACL(ACL_KEY.ASSET.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: ASSET_FILE_SIZE_LIMIT },
      fileFilter(req, file, callback) {
        const allowed = /^(image|video)\//;
        if (!allowed.test(file.mimetype)) {
          callback(new Error('Only image and video files are allowed'), false);
        } else {
          callback(null, true);
        }
      },
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: IRequestWithUser,
    @Body('category') category?: string,
    @Body('tags') tags?: string,
  ) {
    const asset = await this.assetService.uploadFile({
      file,
      propertyId: req.user.propertyId,
      userId: req.user._id,
      category,
      tags: tags ? (() => { try { return JSON.parse(tags); } catch { return [tags]; } })() : undefined,
    });

    return { data: asset, message: 'Asset uploaded' };
  }

  @ACL(ACL_KEY.ASSET.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get()
  async listAssets(
    @Query() query: ListAssetDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.assetService.listAssets({
      propertyId: req.user.propertyId,
      options: query,
    });
  }

  @ACL(ACL_KEY.ASSET.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get(':id')
  async getAsset(
    @Param('id') id: string,
    @Req() req: IRequestWithUser,
  ) {
    const asset = await this.assetService.getAsset(id, req.user.propertyId);

    return { data: asset, message: 'Asset details' };
  }

  @ACL(ACL_KEY.ASSET.UPDATE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Patch(':id')
  async updateAsset(
    @Param('id') id: string,
    @Body() data: UpdateAssetDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.assetService.updateAsset({
      id,
      propertyId: req.user.propertyId,
      data,
    });
  }

  @ACL(ACL_KEY.ASSET.DELETE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Delete(':id')
  async deleteAsset(
    @Param('id') id: string,
    @Req() req: IRequestWithUser,
  ) {
    return await this.assetService.deleteAsset(id, req.user.propertyId);
  }
}
