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
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AclGuard } from 'src/auth/acl.guard';
import { ACL } from 'src/utils/decorators/acl.decorator';
import { ACL_KEY } from 'src/utils/constants';
import { IRequestWithUser } from 'src/utils/types';
import { ContentService } from './content.service';
import { CreateContentDto, UpdateContentDto, UpdateContentStatusDto, GenerateCaptionDto } from './dto/create-content.dto';
import { ListContentDto } from './dto/list-content.dto';
import { ListPipelineDto, MoveContentDto, BrainDumpDto } from './dto/pipeline-content.dto';

@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @ACL(ACL_KEY.CONTENT.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post()
  async create(
    @Body() data: CreateContentDto,
    @Req() req: IRequestWithUser,
  ) {
    const content = await this.contentService.create({
      data,
      propertyId: req.user.propertyId,
      userId: req.user._id,
    });

    return { data: { id: content._id }, message: 'Content created' };
  }

  @ACL(ACL_KEY.CONTENT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get()
  async list(
    @Query() query: ListContentDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentService.listContents({
      propertyId: req.user.propertyId,
      options: query,
    });
  }

  @ACL(ACL_KEY.CONTENT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('calendar')
  async getCalendar(
    @Query('start') start: string,
    @Query('end') end: string,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentService.getCalendar({
      propertyId: req.user.propertyId,
      start,
      end,
    });
  }

  // ─── Pipeline Endpoints ────────────────────────────────────────

  @ACL(ACL_KEY.CONTENT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('pipeline')
  async listPipeline(
    @Query() query: ListPipelineDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentService.listPipeline({
      propertyId: req.user.propertyId,
      options: query,
    });
  }

  @ACL(ACL_KEY.CONTENT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('pipeline/counts')
  async getPipelineCounts(@Req() req: IRequestWithUser) {
    return await this.contentService.getPipelineCounts(req.user.propertyId);
  }

  @ACL(ACL_KEY.CONTENT.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('brain-dump')
  async createBrainDump(
    @Body() data: BrainDumpDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentService.createBrainDump({
      data,
      propertyId: req.user.propertyId,
      userId: req.user._id,
    });
  }

  @ACL(ACL_KEY.CONTENT.MOVE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Patch(':id/move')
  async moveContent(
    @Param('id') id: string,
    @Body() data: MoveContentDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentService.moveContent({
      id,
      propertyId: req.user.propertyId,
      userId: req.user._id,
      data,
    });
  }

  // ─── Existing Endpoints ───────────────────────────────────────

  @ACL(ACL_KEY.CONTENT.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('generate-caption')
  async generateCaption(
    @Body() data: GenerateCaptionDto,
    @Req() req: IRequestWithUser,
  ) {
    const result = await this.contentService.generateCaption({
      propertyId: req.user.propertyId,
      data,
    });

    return { data: result, message: 'Caption generated' };
  }

  @ACL(ACL_KEY.CONTENT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get(':id')
  async getContent(
    @Param('id') id: string,
    @Req() req: IRequestWithUser,
  ) {
    const content = await this.contentService.getContent(
      id,
      req.user.propertyId,
    );

    return { data: content, message: 'Content details' };
  }

  @ACL(ACL_KEY.CONTENT.UPDATE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() data: UpdateContentDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentService.update({
      id,
      propertyId: req.user.propertyId,
      userId: req.user._id,
      data,
    });
  }

  @ACL(ACL_KEY.CONTENT.APPROVE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() data: UpdateContentStatusDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentService.updateStatus({
      id,
      propertyId: req.user.propertyId,
      userId: req.user._id,
      data,
    });
  }

  @ACL(ACL_KEY.CONTENT.PUBLISH)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post(':id/publish')
  async publishNow(
    @Param('id') id: string,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentService.publishNow({
      id,
      propertyId: req.user.propertyId,
    });
  }

  @ACL(ACL_KEY.CONTENT.PUBLISH)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post(':id/schedule')
  async schedule(
    @Param('id') id: string,
    @Body('scheduledAt') scheduledAt: string,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentService.scheduleContent({
      id,
      propertyId: req.user.propertyId,
      scheduledAt: new Date(scheduledAt),
    });
  }

  @ACL(ACL_KEY.CONTENT.DELETE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Delete(':id')
  async delete(
    @Param('id') id: string,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentService.delete(id, req.user.propertyId);
  }
}
