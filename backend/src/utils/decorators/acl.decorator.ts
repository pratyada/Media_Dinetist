import { SetMetadata } from '@nestjs/common';
import { ACLS_KEY } from '../constants';

export const ACL = (...acls: string[]) => SetMetadata(ACLS_KEY, acls);
