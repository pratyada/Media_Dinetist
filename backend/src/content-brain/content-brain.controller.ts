import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AclGuard } from 'src/auth/acl.guard';
import { ACL } from 'src/utils/decorators/acl.decorator';
import { ACL_KEY } from 'src/utils/constants';
import { IRequestWithUser } from 'src/utils/types';
import { ContentBrainService } from './content-brain.service';
import { GenerateIdeasDto, AutoDraftDto, ProcessBrainDumpDto } from './dto/generate-ideas.dto';
import { GenerateImageDto } from './dto/generate-image.dto';

@Controller('content-brain')
export class ContentBrainController {
  constructor(private readonly contentBrainService: ContentBrainService) {}

  @ACL(ACL_KEY.CONTENT.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('generate-ideas')
  async generateIdeas(
    @Body() data: GenerateIdeasDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentBrainService.generateIdeas({
      propertyId: req.user.propertyId,
      userId: req.user._id,
      data,
    });
  }

  @ACL(ACL_KEY.CONTENT.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('auto-draft/:ideaId')
  async autoDraft(
    @Param('ideaId') ideaId: string,
    @Body() body: Omit<AutoDraftDto, 'ideaId'>,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentBrainService.autoDraft({
      propertyId: req.user.propertyId,
      userId: req.user._id,
      data: { ideaId, ...body },
    });
  }

  @ACL(ACL_KEY.CONTENT.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('process-brain-dump')
  async processBrainDump(
    @Body() data: ProcessBrainDumpDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentBrainService.processBrainDump({
      propertyId: req.user.propertyId,
      userId: req.user._id,
      data,
    });
  }

  @ACL(ACL_KEY.CONTENT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('suggestions')
  async getSuggestions(@Req() req: IRequestWithUser) {
    return await this.contentBrainService.getSuggestions(req.user.propertyId);
  }

  @ACL(ACL_KEY.ASSET.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('generate-image')
  async generateImage(
    @Body() data: GenerateImageDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.contentBrainService.generateImage({
      propertyId: req.user.propertyId,
      userId: req.user._id,
      data,
    });
  }
}
