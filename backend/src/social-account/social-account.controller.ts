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
import { SocialAccountService } from './social-account.service';
import { SocialPlatform } from './schemas/social-account.schema';
import { UpdateSocialAccountBrandDto } from './dto/create-social-account.dto';

@Controller('social-account')
export class SocialAccountController {
  constructor(private readonly socialAccountService: SocialAccountService) {}

  @ACL(ACL_KEY.SOCIAL_ACCOUNT.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('connect')
  async getConnectUrl(@Query('platform') platform: SocialPlatform) {
    const url = this.socialAccountService.getOAuthUrl(
      platform ?? SocialPlatform.INSTAGRAM,
    );

    return { data: { url }, message: 'Redirect to this URL' };
  }

  @ACL(ACL_KEY.SOCIAL_ACCOUNT.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('callback')
  async handleCallback(
    @Query('code') code: string,
    @Req() req: IRequestWithUser,
  ) {
    const accounts = await this.socialAccountService.handleOAuthCallback({
      code,
      propertyId: req.user.propertyId,
      userId: req.user._id,
    });

    return {
      data: accounts,
      message: `${accounts.length} account(s) connected`,
    };
  }

  @ACL(ACL_KEY.SOCIAL_ACCOUNT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get()
  async listAccounts(@Req() req: IRequestWithUser) {
    const accounts = await this.socialAccountService.listAccounts(
      req.user.propertyId,
    );

    return { data: accounts, message: 'Social accounts' };
  }

  @ACL(ACL_KEY.SOCIAL_ACCOUNT.UPDATE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Patch(':id')
  async updateBrandConfig(
    @Param('id') id: string,
    @Body() data: UpdateSocialAccountBrandDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.socialAccountService.updateBrandConfig({
      accountId: id,
      propertyId: req.user.propertyId,
      data,
    });
  }

  @ACL(ACL_KEY.SOCIAL_ACCOUNT.DELETE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Delete(':id')
  async disconnect(
    @Param('id') id: string,
    @Req() req: IRequestWithUser,
  ) {
    return await this.socialAccountService.disconnect({
      accountId: id,
      propertyId: req.user.propertyId,
    });
  }

  @ACL(ACL_KEY.SOCIAL_ACCOUNT.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post(':id/refresh-token')
  async refreshToken(
    @Param('id') id: string,
    @Req() req: IRequestWithUser,
  ) {
    return await this.socialAccountService.refreshToken(
      id,
      req.user.propertyId,
    );
  }
}
