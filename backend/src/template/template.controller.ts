import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { TemplateService } from './template.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AclGuard } from 'src/auth/acl.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { ACL_KEY, FILE_SIZE_LIMIT } from 'src/utils/constants';
import { fileTypeFilter } from 'src/utils/helper';
import { CreateTemplateDto } from './dto/create-template.dto';
import { IRequestWithUser } from 'src/utils/types';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { UpdateTemplateParams } from './dto/update-template-params.dto';
import { ACL } from 'src/utils/decorators/acl.decorator';
import { ListTemplateDto } from './dto/list-template.dto';
import { SendTemplateDto } from './dto/send-template.dto';
import { TemplateIdParamDto } from './dto/template-id-param.dto';

@Controller('template')
export class TemplateController {
  constructor(private readonly templateService: TemplateService) {}

  @ACL(ACL_KEY.TEMPLATE.ADD, ACL_KEY.TEMPLATE.UPDATE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('file')
  @UseInterceptors(
    FileInterceptor('file', {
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
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    const serviceResponse = await this.templateService.uploadFile({
      file,
    });

    return {
      data: {
        url: serviceResponse,
      },
      message: 'Success',
    };
  }

  @ACL(ACL_KEY.TEMPLATE.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('')
  async createTemplate(
    @Body() data: CreateTemplateDto,
    @Req() req: IRequestWithUser,
  ) {
    const templateDetails = await this.templateService.create({
      ...data,
      createdBy: req.user._id,
      propertyId: req.user.propertyId,
    });

    return {
      data: {
        id: templateDetails._id,
      },
      message: 'Template created',
    };
  }

  @ACL(ACL_KEY.TEMPLATE.UPDATE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Patch(':id')
  async updateTemplate(
    @Body() data: UpdateTemplateDto,
    @Req() req: IRequestWithUser,
    @Param() params: UpdateTemplateParams,
  ) {
    const doesTemplateExists = await this.templateService.findOne({
      filter: {
        propertyId: req.user.propertyId,
        _id: params.id,
      },
    });

    if (!doesTemplateExists) {
      throw new HttpException('Template not found', HttpStatus.NOT_FOUND);
    }

    await this.templateService.update({
      filter: {
        _id: params.id,
      },
      update: {
        $set: {
          updatedBy: req.user._id,
          ...data,
        },
      },
    });

    return {
      message: 'Template updated',
    };
  }

  @ACL(ACL_KEY.TEMPLATE.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('')
  async listTemplates(
    @Query() query: ListTemplateDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.templateService.listTemplates({
      options: query,
      propertyId: req.user.propertyId,
    });
  }

  @ACL(ACL_KEY.TEMPLATE.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get(':id')
  async getTemplate(
    @Param() params: UpdateTemplateParams,
    @Req() req: IRequestWithUser,
  ) {
    const template = await this.templateService.findOne({
      filter: {
        _id: params.id,
        propertyId: req.user.propertyId,
      },
    });

    if (!template) {
      throw new HttpException('Template not found', HttpStatus.NOT_FOUND);
    }

    return {
      data: template,
      message: 'Template details',
    };
  }

  @ACL(ACL_KEY.TEMPLATE.SEND)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post(':id/send')
  async sendMail(
    @Body() data: SendTemplateDto,
    @Param() params: UpdateTemplateParams,
    @Req() req: IRequestWithUser,
  ) {
    await this.templateService.sendTemplate({
      data,
      templateId: params.id,
      userId: req.user._id,
      propertyId: req.user.propertyId,
    });

    return {
      message: `Processing the request.`,
    };
  }

  @ACL(ACL_KEY.TEMPLATE.DELETE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Delete(':templateId')
  async deleteTemplate(
    @Param() params: TemplateIdParamDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.templateService.deleteTemplate({
      propertyId: req.user.propertyId,
      templateId: params.templateId,
      userId: req.user._id,
      userRole: req.user.role,
    });
  }
}
