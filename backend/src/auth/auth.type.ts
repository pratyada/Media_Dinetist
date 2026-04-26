import { UserDocument } from 'src/user/schemas/user.schema';

export interface IPayload {
  email: string;
  id: string;
  username: string;
}

export interface UserAuthResponse {
  _id: string;
  role: string;
  email: string;
  dob: Date;
  firstName: string;
  lastName: string;
  phone: string;
  countryCode: string;
}

export interface IAuthResponse {
  user: UserDocument;
  token: string;
}

export interface IGetUserDetails {
  id: string;
}
