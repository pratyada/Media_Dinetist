import { PipelineStage } from 'mongoose';
import { UserPublicFields } from 'src/user/user.constants';
import { UserCollection } from 'src/user/user.helper';
import { getPublicFieldsObject } from 'src/utils/helper';

export const MailCollection = 'mails';

export const MailLookupFields = ['user'] as const;

export const MailLookupName: {
  [k in (typeof MailLookupFields)[number]]: string;
} = {
  user: 'userDetails',
};

export const MailLookup: () => {
  [k in (typeof MailLookupFields)[number]]: Exclude<
    PipelineStage,
    PipelineStage.Merge | PipelineStage.Out
  >[];
} = () => ({
  user: [
    {
      $lookup: {
        from: UserCollection,
        as: MailLookupName.user,
        localField: 'userId',
        foreignField: '_id',
        pipeline: [
          {
            $project: getPublicFieldsObject(UserPublicFields),
          },
        ],
      },
    },
    {
      $unwind: {
        path: `$${MailLookupName.user}`,
        preserveNullAndEmptyArrays: true,
      },
    },
  ],
});
