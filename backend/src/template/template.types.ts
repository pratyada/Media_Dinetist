import { ISendMailOptions } from '@nestjs-modules/mailer';
import { PaginationFilter } from 'src/utils/types';

export interface IListTemplateFilters extends PaginationFilter {
  search?: string;
}

export interface ITemplateOptions {
  data: ISendMailOptions;
  userId?: string;
  tag: string;
  templateId: string;
  category?: string[];
  count: number;
  propertyId: string;
  emailList: string[];
}
