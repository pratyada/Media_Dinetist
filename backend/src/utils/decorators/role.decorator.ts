import { SetMetadata } from '@nestjs/common';
import { ROLE_KEY } from '../constants';

export const Role = (...roles: string[]) => SetMetadata(ROLE_KEY, roles);
