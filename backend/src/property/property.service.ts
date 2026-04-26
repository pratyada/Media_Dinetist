import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { S3Service } from 'src/utils/s3/s3.service';
import { IFindOneEntity } from 'src/utils/types';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { PropertyRepository } from './repositories/property.repository';
import { PropertyDocument } from './schemas/property.schema';

@Injectable()
export class PropertyService {
  constructor(
    private propertyRepository: PropertyRepository,
    private s3Service: S3Service,
  ) {}

  async getPropertyList() {
    return await this.propertyRepository.findAll({
      filter: {},
      projection: { name: 1, slug: 1, _id: 0 },
    });
  }

  async getPropertyDetails(params: IFindOneEntity<PropertyDocument>) {
    const details = await this.propertyRepository.findOne(params);

    if (!details) {
      throw new HttpException('Not Found', HttpStatus.NOT_FOUND);
    }

    if (details.companyLogo) {
      details.companyLogo = await this.s3Service.getS3Link({
        key: details.companyLogo,
      });
    }

    return details;
  }

  async updateProperty({
    data,
    propertyId,
    file,
  }: {
    data: UpdatePropertyDto & {
      companyLogo?: string;
    };
    propertyId: string;
    file?: Express.Multer.File;
  }) {
    const doesPropertyExists = await this.propertyRepository.findOne({
      filter: {
        _id: propertyId,
      },
    });

    if (!doesPropertyExists) {
      throw new HttpException('Property not found', HttpStatus.NOT_FOUND);
    }

    if (file) {
      const result = await this.s3Service.uploadFileToS3({
        file,
        location: `${propertyId}/logo`,
      });

      data.companyLogo = result.key;
    }

    return await this.propertyRepository.update({
      filter: {
        _id: propertyId,
      },
      update: {
        $set: data,
      },
    });
  }
}
