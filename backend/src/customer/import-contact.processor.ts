import {
  OnQueueCompleted,
  OnQueueFailed,
  Process,
  Processor,
} from '@nestjs/bull';
import { Job } from 'bull';
import { CustomerRepository } from 'src/customer/repositories/customer.repository';
import { ObjectId } from 'mongodb';
import { IImportContactData } from './customer.types';
import { QUEUES } from 'src/utils/constants';
import { CustomerImportRepository } from './repositories/customer-import.repository';
import { DropdownRepository } from 'src/dropdown/repositories/dropdown.repository';
import { DROPDOWN_TYPES } from 'src/dropdown/dropdown.constants';
import { FilterQuery } from 'mongoose';
import { CustomerDocument } from './schemas/customer.schema';

@Processor(QUEUES.IMPORT_CONTACT)
export class ImportContactProvider {
  constructor(
    private customerRepository: CustomerRepository,
    private customerImportRepository: CustomerImportRepository,
    private dropdownRepository: DropdownRepository,
  ) {}

  @Process()
  async importContact(job: Job<IImportContactData>) {
    const { data } = job;
    const { contacts, userId, propertyId, importDataId } = data;

    const stats = {
      created: 0,
      updated: 0,
      errored: 0,
    };

    const errors = [];

    const processedContacts = contacts
      .filter(
        (contact) =>
          contact.name?.trim() &&
          contact.email?.trim() &&
          contact.category?.trim(),
      )
      .map((contact) => ({
        name: contact.name?.trim(),
        email: contact.email.toLowerCase().trim(),
        category: contact.category
          ?.split(';')
          .map((category) => category.toLowerCase().trim()),
        phone: contact.phone,
      }));

    const uniqueCustomerCategories = Object.keys(
      processedContacts
        .map((item) => item.category ?? [])
        .flat()
        .reduce((prev, curr) => ({ ...prev, [curr]: 1 }), {}),
    );

    const categories = await this.dropdownRepository.findAll({
      filter: {
        propertyId: new ObjectId(propertyId),
        type: DROPDOWN_TYPES.CUSTOMER_CATEGORY,
      },
      projection: {
        name: 1,
      },
    });

    const categoriesToAdd = uniqueCustomerCategories.filter(
      (category) => !categories.find((item) => item.name === category),
    );

    for (const category of categoriesToAdd) {
      await this.dropdownRepository.create({
        name: category,
        propertyId: new ObjectId(propertyId),
        type: DROPDOWN_TYPES.CUSTOMER_CATEGORY,
      });
    }

    // Upserting records into contacts collection
    for (const contact of processedContacts) {
      try {
        const filter: FilterQuery<CustomerDocument> = {
          $or: [
            {
              email: { $regex: contact.email, $options: 'i' },
              $or: [
                {
                  propertyId: null,
                },
                {
                  propertyId: new ObjectId(propertyId),
                },
              ],
            },
          ],
        };

        if (contact.phone) {
          if (!filter.$or) {
            filter.$or = [];
          }

          filter.$or.push({
            phoneNo: { $regex: contact.phone, $options: 'i' },
            $or: [
              {
                propertyId: null,
              },
              {
                propertyId: new ObjectId(propertyId),
              },
            ],
          });
        }

        const doesContactExist = await this.customerRepository.findOne({
          filter,
        });

        if (doesContactExist) {
          doesContactExist.name = contact.name ?? '';
          doesContactExist.category = contact.category ?? [];
          doesContactExist.modifiedBy = new ObjectId(userId);
          await doesContactExist.save();
          stats.updated += 1;
        } else {
          await this.customerRepository.create({
            email: contact.email,
            name: contact.name,
            category: contact.category,
            phoneNo: contact.phone,
            createdBy: new ObjectId(userId),
            modifiedBy: new ObjectId(userId),
          });
          stats.created += 1;
        }
      } catch (error) {
        errors.push(error);
        stats.errored += 1;
      }
    }

    await this.customerImportRepository.update({
      filter: { _id: new ObjectId(importDataId) },
      update: {
        $set: {
          logs: {
            errors,
          },
          stats,
          status: 'success',
        },
      },
    });
  }

  @OnQueueCompleted()
  async onComplete(job: Job<IImportContactData>) {
    console.log('Import contacts completed');
  }

  @OnQueueFailed()
  async onError(job: Job<IImportContactData>, err: Error) {
    console.log(err);

    await this.customerImportRepository.update({
      filter: {
        id: job.data.importDataId,
      },
      update: {
        $set: {
          status: 'error',
        },
      },
    });
  }
}
