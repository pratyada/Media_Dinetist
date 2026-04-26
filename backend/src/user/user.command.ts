import { Injectable } from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { Command, Positional } from 'nestjs-command';
import { ACL_KEY } from 'src/utils/constants';
import { UserRepository } from './repositories/user.repository';
import { AuthType } from './user.types';

@Injectable()
export class UserCommand {
  constructor(private userRepository: UserRepository) {}

  @Command({
    command:
      'create:user <propertyId> <email> <countryCode> <phone> <firstName> <lastName> <username>',
    describe: 'Creates a user account for admin',
  })
  async createAdminUser(
    @Positional({
      name: 'propertyId',
      describe: 'Property ID',
    })
    propertyId: string,
    @Positional({
      name: 'email',
      describe: 'Email of the user',
    })
    email: string,
    @Positional({
      name: 'countryCode',
      describe: "Country code of the user's phone number",
    })
    countryCode: string,
    @Positional({
      name: 'phone',
      describe: "User's phone number",
    })
    phone: string,
    @Positional({
      name: 'firstName',
      describe: "User's first name",
    })
    firstName: string,
    @Positional({
      name: 'lastName',
      describe: "User's last name",
    })
    lastName: string,
    @Positional({
      name: 'username',
      describe: 'Username',
    })
    username: string,
  ) {
    const user = await this.userRepository.create({
      authType: AuthType.CREDENTIALS,
      propertyId: new ObjectId(propertyId),
      firstName,
      lastName,
      username,
      countryCode,
      phone,
      acls: Object.keys(ACL_KEY)
        .map((domain: keyof typeof ACL_KEY) =>
          Object.keys(ACL_KEY[domain]).map(
            (access: any) =>
              (ACL_KEY as Record<string, Record<string, string>>)[domain][
                access
              ],
          ),
        )
        .flat(),
      email,
      password: 'test123',
      role: 'admin',
    });

    console.log(user._id);
  }

  @Command({
    command: 'update:user-acl:file-import',
    describe: 'Update ACL to include file-import',
  })
  async updateFileImportAcl() {
    const data = await this.userRepository.updateMany({
      filter: {
        acls: ACL_KEY.REVENUE.ADD,
      },
      update: {
        $push: {
          acls: ACL_KEY.REVENUE.IMPORT_FILE,
        },
      },
    });

    console.log(data);
  }

  @Command({
    command: 'update:user:email',
    describe: 'Update email to remove property related details',
  })
  async updateUserEmail() {
    const users = await this.userRepository.findAll({
      filter: {},
      populate: [{ path: 'propertyId', select: ['name', '_id'] }],
    });

    for (const user of users) {
      const newEmail = user.email.replace(/\+[^@]+/, '');
      // group[(user.propertyId as any).name] = [
      //   ...(group[(user.propertyId as any).name] ?? []),
      //   newEmail,
      // ];
      user.email = newEmail;
      await user.save();
      console.log(
        `User: ${newEmail}, property: ${(user.propertyId as any)?.name} saved.`,
      );
    }

    // console.log(group);
  }
}
