import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';
import { Command, Positional } from 'nestjs-command';
import slugify from 'slugify';
import { PropertyRepository } from './repositories/property.repository';

@Injectable()
export class PropertyCommand {
  constructor(private propertyRepository: PropertyRepository) {}

  @Command({
    command: 'create:property <name> <slug> <email>',
    describe: 'Creates a property with fake details',
  })
  async createProperty(
    @Positional({
      name: 'name',
    })
    name: string,
    @Positional({
      name: 'slug',
    })
    slug: string,
    @Positional({
      name: 'email',
    })
    email: string,
  ) {
    const property = await this.propertyRepository.create({
      name: name ?? faker.company.name(),
      slug: slug,
      country: faker.location.country(),
      state: faker.location.state(),
      city: faker.location.city(),
      latitude: faker.location.latitude().toString(),
      longitude: faker.location.longitude().toString(),
      countryCode: faker.location.countryCode('numeric'),
      phone: faker.string.numeric(10),
      email,
      address: faker.location.streetAddress(),
    });

    console.log(property._id);
  }

  @Command({
    command: 'migrate:slug',
    describe: 'Adds slug to all property without slug',
  })
  async migrateSlugs() {
    const properties = await this.propertyRepository.findAll({
      filter: {
        // slug: { $exists: false },
      },
    });

    for (const property of properties) {
      property.slug = slugify(property.name, {
        lower: true,
        trim: true,
      });

      await property.save();
    }
  }
}
