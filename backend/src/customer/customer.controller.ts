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
  UseGuards,
} from '@nestjs/common';
import { CustomerService } from './customer.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { IRequestWithUser } from 'src/utils/types';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { AclGuard } from 'src/auth/acl.guard';
import { ACL } from 'src/utils/decorators/acl.decorator';
import { GetCustomerDto } from './dto/get-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { DeleteCustomerDto } from './dto/delete-customer.dto';
import { ListCustomersDto } from './dto/list-customers.dto';
import { S3Service } from 'src/utils/s3/s3.service';
import { nanoid } from 'nanoid';
import { ImportContactDto } from './dto/import-contacts.dto';
import { csv2Json } from 'src/utils/helper';
import { Queue } from 'bull';
import { IImportContactData } from './customer.types';
import { InjectQueue } from '@nestjs/bull';
import { ACL_KEY, QUEUES } from 'src/utils/constants';
import { CustomerImportRepository } from './repositories/customer-import.repository';
import { ListCustomersWithPaginationDto } from './dto/list-customers-with-pagination.dto';

@Controller('customer')
export class CustomerController {
  constructor(
    private readonly customerService: CustomerService,
    private readonly s3Service: S3Service,
    @InjectQueue(QUEUES.IMPORT_CONTACT)
    private readonly importContactQueue: Queue<IImportContactData>,
    private customerImportRepository: CustomerImportRepository,
  ) {}

  @ACL(ACL_KEY.CONTACT.ADD)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Post('/')
  async createCustomer(
    @Body() createCustomerDto: CreateCustomerDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.customerService.createCustomer({
      createCustomerDto,
      propertyId: req.user.propertyId,
      userId: req.user._id,
    });
  }

  @ACL(ACL_KEY.CONTACT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('/')
  async listCustomer(
    @Query() query: ListCustomersDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.customerService.listCustomer({
      query,
      propertyId: req.user.propertyId,
    });
  }

  @ACL(ACL_KEY.CONTACT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('/list')
  async listCustomerWithPagination(
    @Query() query: ListCustomersWithPaginationDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.customerService.listCustomerWithPagination({
      params: query,
      propertyId: req.user.propertyId,
    });
  }

  @ACL(ACL_KEY.CONTACT.ADD)
  @UseGuards(JwtAuthGuard)
  @Get('get-upload-link')
  async uploadContactFile(@Req() req: IRequestWithUser) {
    const path = `${req.user.propertyId}/customer/import/${nanoid()}.csv`;
    const s3Data = await this.s3Service.getS3Link({
      key: path,
      command: 'put',
    });

    return {
      data: {
        s3Link: s3Data,
        path,
      },
    };
  }

  @ACL(ACL_KEY.CONTACT.ADD)
  @UseGuards(JwtAuthGuard)
  @Post('import-customer')
  async importContact(
    @Body() data: ImportContactDto,
    @Req() req: IRequestWithUser,
  ) {
    const s3Payload = await this.s3Service.getFileContent({
      key: data.path,
    });

    const body = await s3Payload.Body?.transformToString();

    if (!body) {
      throw new HttpException('Invalid file content', HttpStatus.BAD_REQUEST);
    }

    const contacts: any = csv2Json(body, [
      'email',
      'name',
      'category',
      'phone',
    ]);

    const importData = await this.customerImportRepository.create({
      status: 'pending',
      createdBy: req.user._id,
      propertyId: req.user.propertyId,
    });

    await this.importContactQueue.add({
      contacts,
      propertyId: req.user.propertyId.toString(),
      userId: req.user._id.toString(),
      importDataId: importData._id.toString(),
    });

    return {
      data: {
        message: 'Contacts import started',
      },
    };
  }

  @ACL(ACL_KEY.CONTACT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('/category')
  async getContactCategoryList(@Req() req: IRequestWithUser) {
    const serviceResponse = await this.customerService.getContactCategoryList({
      propertyId: req.user.propertyId,
    });

    return {
      data: serviceResponse,
      message: 'Contact Categories',
    };
  }

  @ACL(ACL_KEY.CONTACT.READ)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Get('/:id')
  async getCustomerDetails(
    @Param() params: GetCustomerDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.customerService.getCustomerDetails({
      customerId: params.id,
      propertyId: req.user.propertyId,
    });
  }

  @ACL(ACL_KEY.CONTACT.UPDATE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Patch('/:id')
  async updateCustomer(
    @Body() updateCustomerDto: UpdateCustomerDto,
    @Param() params: GetCustomerDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.customerService.updateCustomer({
      updateCustomerDto,
      customerId: params.id,
      propertyId: req.user.propertyId,
      userId: req.user._id,
    });
  }

  @ACL(ACL_KEY.CONTACT.DELETE)
  @UseGuards(JwtAuthGuard, AclGuard)
  @Delete('/:id')
  async deleteCustomer(
    @Param() params: DeleteCustomerDto,
    @Req() req: IRequestWithUser,
  ) {
    return await this.customerService.deleteCustomer({
      customerId: params.id,
      propertyId: req.user.propertyId,
    });
  }
}
