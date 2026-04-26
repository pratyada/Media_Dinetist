import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { UserRepository } from './repositories/user.repository';
import { ListUsersWithPaginationDto } from './dto/list-users.dto';
import { FilterQuery, Types } from 'mongoose';
import { LIST_USER_DEFAULT_SIZE } from './user.constants';
import { generatePaginationFilters, getPaginatedData } from 'src/utils/helper';
import { User } from './schemas/user.schema';
import { AddUserDto } from './dto/add-user.dto';
import { AuthType } from './user.types';
import { customAlphabet } from 'nanoid';
import { UpdateUserDto } from './dto/update-user.dto';
import { ACL_KEY } from 'src/utils/constants';

@Injectable()
export class UserService {
  constructor(private userRepository: UserRepository) {}

  async listUsers({
    params,
    propertyId,
  }: {
    params: ListUsersWithPaginationDto;
    propertyId: Types.ObjectId;
  }) {
    const { limit, page, skip } = generatePaginationFilters({
      filters: { limit: params.limit, page: params.page },
      defaultLimit: LIST_USER_DEFAULT_SIZE,
    });

    const filter: FilterQuery<User> = {
      propertyId,
    };

    const data = await this.userRepository.findAll({
      filter,
      limit,
      skip,
      sort: {
        firstName: 1,
        lastName: 1,
      },
    });

    const count = await this.userRepository.count({ filter });

    return getPaginatedData({
      result: {
        count: count,
        data,
      },
      settings: {
        limit,
        page,
        skip,
      },
    });
  }

  async addUser({
    data,
    propertyId,
  }: {
    data: AddUserDto;
    propertyId: Types.ObjectId;
  }) {
    const doesUserExists = await this.userRepository.findOne({
      filter: {
        email: data.email,
      },
    });

    if (doesUserExists) {
      throw new HttpException('Email already used', HttpStatus.BAD_REQUEST);
    }

    const user = await this.userRepository.create({
      authType: AuthType.CREDENTIALS,
      propertyId,
      firstName: data.firstName,
      lastName: data.lastName,
      countryCode: data.countryCode,
      phone: data.phone,
      email: data.email,
      password: customAlphabet('0123456789', 10)(),
      role: data.role,
      acls: [ACL_KEY.HOME.READ],
    });

    return {
      data: {
        _id: user._id,
      },
    };
  }

  async updateUser({
    data,
    propertyId,
    id,
    isAdmin,
  }: {
    data: UpdateUserDto;
    propertyId: Types.ObjectId;
    id: Types.ObjectId;
    isAdmin?: boolean;
  }) {
    const doesUserExists = await this.userRepository.findOne({
      filter: {
        _id: id,
        propertyId,
      },
    });

    if (!doesUserExists) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    if (!isAdmin && data.role && data.role !== doesUserExists.role) {
      throw new HttpException('Changing role forbidden', HttpStatus.FORBIDDEN);
    }

    await this.userRepository.update({
      filter: {
        _id: id,
      },
      update: {
        $set: { ...data },
      },
    });
  }
}
