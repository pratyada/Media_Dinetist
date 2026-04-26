export const CUSTOMER_COLLECTION_NAME = 'customers';

export interface IImportContactData {
  contacts: Array<{
    email: string;
    name?: string;
    category?: string;
    phone?: string;
  }>;
  userId: string;
  propertyId: string;
  importDataId: string;
}
