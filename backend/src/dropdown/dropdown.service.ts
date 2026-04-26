import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Country, State, City } from 'country-state-city';
import { DropdownRepository } from './repositories/dropdown.repository';
import { FilterQuery, Types } from 'mongoose';
import { CreateValueDto } from './dto/create-value.dto';
import { DropdownDocument } from './schema/dropdown.schema';
import { ListDropdownQueryDto } from './dto/list-dropdown-query.dto';
import { ObjectId } from 'mongodb';

@Injectable()
export class DropdownService {
  constructor(private dropdownRepository: DropdownRepository) {}

  getCountryList() {
    return Country.getAllCountries();
  }

  getStateList({ countryCode }: { countryCode: string }) {
    return State.getStatesOfCountry(countryCode);
  }

  getCityList({
    countryCode,
    stateCode,
  }: {
    countryCode: string;
    stateCode: string;
  }) {
    return City.getCitiesOfState(countryCode, stateCode);
  }

  async createDropdownValue({
    propertyId,
    data,
  }: {
    propertyId: Types.ObjectId;
    data: CreateValueDto;
  }) {
    const where: FilterQuery<DropdownDocument> = {
      type: data.type,
      name: {
        $regex: data.name,
        $options: 'i',
      },
      propertyId,
    };

    if (data.parentType) {
      const doesParentTypeExists = await this.dropdownRepository.findOne({
        filter: {
          _id: data.parentType,
        },
      });

      if (!doesParentTypeExists) {
        throw new HttpException('Invalid parent type', HttpStatus.BAD_REQUEST);
      }

      where.parentType = data.parentType;
    }

    const doesValueExists = await this.dropdownRepository.findOne({
      filter: where,
    });

    if (doesValueExists) {
      throw new HttpException('Duplicates not allowed', HttpStatus.BAD_REQUEST);
    }

    const result = await this.dropdownRepository.create({
      ...data,
      propertyId,
    });

    return {
      data: {
        _id: result._id,
      },
    };
  }

  async listDropdown({
    propertyId,
    type,
    query,
  }: {
    propertyId: Types.ObjectId;
    type: string;
    query: ListDropdownQueryDto;
  }) {
    const filter: FilterQuery<DropdownDocument> = {
      type,
      propertyId,
    };

    if (query.category) {
      filter.parentType = new ObjectId(query.category);
    }

    const data = await this.dropdownRepository.findAll({
      filter,
    });

    return {
      data,
    };
  }
}
