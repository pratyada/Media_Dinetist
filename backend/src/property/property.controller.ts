import {
  Body,
  Controller,
  Get,
  Patch,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AclGuard } from 'src/auth/acl.guard';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { ACL_KEY, FILE_SIZE_LIMIT } from 'src/utils/constants';
import { ACL } from 'src/utils/decorators/acl.decorator';
import { fileTypeFilter } from 'src/utils/helper';
import { IRequestWithUser } from 'src/utils/types';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { PropertyService } from './property.service';

@Controller('property')
export class PropertyController {
  constructor(private readonly propertyService: PropertyService) {}

  @Get('/list')
  async getPropertyList() {
    return { data: await this.propertyService.getPropertyList() };
  }

  @ACL(ACL_KEY.PROPERTY.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('/')
  async getPropertyDetails(@Req() req: IRequestWithUser) {
    return await this.propertyService.getPropertyDetails({
      filter: {
        _id: req.user.propertyId,
      },
    });
  }

  @ACL(ACL_KEY.PROPERTY.UPDATE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Patch('/')
  @UseInterceptors(
    FileInterceptor('companyLogoFile', {
      limits: {
        fileSize: FILE_SIZE_LIMIT,
      },
      fileFilter(req, file, callback) {
        const isValidType = fileTypeFilter(file, 'image');

        if (!isValidType) {
          callback(new Error('Invalid file type'), false);
        } else {
          callback(null, true);
        }
      },
    }),
  )
  async updatePropertyDetails(
    @Req() req: IRequestWithUser,
    @Body() data: UpdatePropertyDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    await this.propertyService.updateProperty({
      data,
      propertyId: req.user.propertyId.toString(),
      file,
    });

    return {
      message: 'Details updated',
    };
  }
}
