import { AxiosError } from 'axios';
import { Dispatch, SetStateAction } from 'react';

export type DateFormatting = {
  localeMatcher?: 'best fit' | 'lookup';
  weekday?: 'long' | 'short' | 'narrow';
  era?: 'long' | 'short' | 'narrow';
  year?: 'numeric' | '2-digit';
  month?: 'numeric' | '2-digit' | 'long' | 'short' | 'narrow';
  day?: 'numeric' | '2-digit';
  hour?: 'numeric' | '2-digit';
  minute?: 'numeric' | '2-digit';
  second?: 'numeric' | '2-digit';
  timeZoneName?: 'long' | 'short';
  formatMatcher?: 'best fit' | 'basic';
  hour12?: boolean;

  /**
   * Timezone string must be one of IANA. UTC is a universally required recognizable value
   */
  timeZone?: 'UTC' | string;
  dateStyle?: 'full' | 'long' | 'medium' | 'short';
  timeStyle?: 'full' | 'long' | 'medium' | 'short';
  calendar?:
    | 'buddhist'
    | 'chinese'
    | ' coptic'
    | 'ethiopia'
    | 'ethiopic'
    | 'gregory'
    | ' hebrew'
    | 'indian'
    | 'islamic'
    | 'iso8601'
    | ' japanese'
    | 'persian'
    | 'roc';
  dayPeriod?: 'narrow' | 'short' | 'long';
  numberingSystem?:
    | 'arab'
    | 'arabext'
    | 'bali'
    | 'beng'
    | 'deva'
    | 'fullwide'
    | ' gujr'
    | 'guru'
    | 'hanidec'
    | 'khmr'
    | ' knda'
    | 'laoo'
    | 'latn'
    | 'limb'
    | 'mlym'
    | ' mong'
    | 'mymr'
    | 'orya'
    | 'tamldec'
    | ' telu'
    | 'thai'
    | 'tibt';
  hourCycle?: 'h11' | 'h12' | 'h23' | 'h24';
  fractionalSecondDigits?: 1 | 2 | 3;
};

interface MonthYear {
  year: number;
  month: number;
}

interface Fns {
  cardType(cardNumber: string): string;
  formatCardNumber(cardNumber: string): string;
  validateCardNumber(cardNumber: string): boolean;
  validateCardCVC(cvc: string, type?: string): boolean;
  validateCardExpiry(monthYear: string, year?: string): boolean;
  cardExpiryVal(monthYear: string | HTMLInputElement): MonthYear;
}

export type PaymentTypes = {
  fns: Fns;
  formatCardCVC(elem: HTMLInputElement): HTMLInputElement;
  restrictNumeric(elem: HTMLInputElement): HTMLInputElement;
  formatCardNumber(elem: HTMLInputElement): HTMLInputElement;
  formatCardExpiry(elem: HTMLInputElement): HTMLInputElement;
};

export enum AuthType {
  GOOGLE = 'google',
  APPLE = 'apple',
  TWITTER = 'twitter',
  LINKEDIN = 'linkedin',
  FACEBOOK = 'facebook',
  CREDENTIALS = 'credentials',
}

export type UserDataType = {
  _id: string;
  authType: AuthType;
  providerId?: string;
  propertyId: {
    _id: string;
    name: string;
  };
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  countryCode: string;
  phone: string;
  acls: string[];
  role: string;
  password: string;
};

export interface IErrorResponse {
  message: string;
}

export interface IMutationProp<R = unknown, E = IErrorResponse> {
  onSuccess?: (res: R) => void | Promise<void>;
  onError?: (err: AxiosError<E | undefined>) => void | Promise<void>;
}

export interface IApiResponse<T> {
  data: T;
}

export interface ISidebarType<T = undefined, S = undefined, E = undefined> {
  open: boolean;
  data?: T;
  fn?: {
    onSuccess?: (data?: S) => Promise<void> | void;
    onError?: (data?: E) => Promise<void> | void;
  };
}

export interface ISidebarPropType<T> {
  state: T;
  setState: Dispatch<SetStateAction<T>>;
}

export interface ICustomModalFunctions<D = undefined, E = undefined> {
  onSuccess?: (data?: D) => void | Promise<void>;
  onError?: (error?: E) => void | Promise<void>;
}

export interface ICustomModal<
  T = undefined,
  F = undefined | ICustomModalFunctions,
> {
  data?: T;
  open: boolean;
  fn?: F;
}

export type PaginatedDataType<T> = {
  curPage: number;
  lastPage: number;
  records: number;
  limit: number;
  data: Array<T>;
};
