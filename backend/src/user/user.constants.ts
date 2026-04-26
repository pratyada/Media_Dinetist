import { User } from './schemas/user.schema';

export const LIST_USER_DEFAULT_SIZE = 20;

export const UserPublicFields: Array<keyof User> = [
  'email',
  'firstName',
  'lastName',
  'role',
  'phone',
  'countryCode',
];
