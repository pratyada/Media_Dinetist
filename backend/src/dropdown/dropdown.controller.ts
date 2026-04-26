import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DropdownService } from './dropdown.service';
import { GetStateListDto } from './dto/get-state-list.dto';
import { GetCityListDto } from './dto/get-city-list.dto';
import { CreateValueDto } from './dto/create-value.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { IRequestWithUser } from 'src/utils/types';
import { ListDropdownDto } from './dto/list-dropdown.dto';
import { ListDropdownQueryDto } from './dto/list-dropdown-query.dto';

@Controller('dropdown')
export class DropdownController {
  constructor(private readonly dropdownService: DropdownService) {}

  @Get('country')
  getCountryList() {
    const data = this.dropdownService.getCountryList();

    return {
      data,
    };
  }

  @Get('state')
  getStateList(@Query() query: GetStateListDto) {
    const data = this.dropdownService.getStateList({
      countryCode: query.countryCode,
    });

    return {
      data,
    };
  }

  @Get('city')
  getCityList(@Query() query: GetCityListDto) {
    const data = this.dropdownService.getCityList({
      countryCode: query.countryCode,
      stateCode: query.stateCode,
    });

    return {
      data,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('')
  async createDropdownValue(
    @Body() data: CreateValueDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.dropdownService.createDropdownValue({
      propertyId: req.user.propertyId,
      data,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get(':type')
  async listDropdownValues(
    @Param() params: ListDropdownDto,
    @Query() query: ListDropdownQueryDto,
    @Req() req: IRequestWithUser,
  ) {
    return this.dropdownService.listDropdown({
      propertyId: req.user.propertyId,
      type: params.type,
      query,
    });
  }
}
