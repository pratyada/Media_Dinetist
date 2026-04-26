import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AclGuard } from 'src/auth/acl.guard';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { ACL } from 'src/utils/decorators/acl.decorator';
import { ListUserDto } from './dto/list-user.dto';
import { UserRepository } from './repositories/user.repository';
import { ListUsersWithPaginationDto } from './dto/list-users.dto';
import { IRequestWithUser } from 'src/utils/types';
import { UserService } from './user.service';
import { AddUserDto } from './dto/add-user.dto';
import { UserIdParamDto } from './dto/user-id-param.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from 'src/utils/decorators/role.decorator';

@Controller('user')
export class UserController {
  constructor(
    private userRepository: UserRepository,
    private userService: UserService,
  ) {}

  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('/:id')
  async listUser(@Param() params: ListUserDto) {
    const user = await this.userRepository.findOne({
      filter: {
        _id: params.id,
      },
    });

    if (!user) {
      throw new HttpException('Not Found', HttpStatus.NOT_FOUND);
    }

    return {
      data: user,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('/')
  async listUsers(
    @Query() query: ListUsersWithPaginationDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.userService.listUsers({
      params: query,
      propertyId: req.user.propertyId,
    });
  }

  @Role('admin')
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('/')
  async addUser(@Body() data: AddUserDto, @Req() req: IRequestWithUser) {
    return await this.userService.addUser({
      data,
      propertyId: req.user.propertyId,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Patch('/:id')
  async updateUser(
    @Body() data: UpdateUserDto,
    @Req() req: IRequestWithUser,
    @Param() params: UserIdParamDto,
  ) {
    await this.userService.updateUser({
      data,
      propertyId: req.user.propertyId,
      id: params.id,
      isAdmin: req.user.role === 'admin',
    });

    return {
      message: 'Success',
    };
  }
}
