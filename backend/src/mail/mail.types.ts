import { PaginationFilter } from 'src/utils/types';

export enum MailStatus {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed',
  BOUNCED = 'bounced',
}

export interface IListMailFilters extends PaginationFilter {
  search?: string;
}
