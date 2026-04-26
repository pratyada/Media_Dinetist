import { PipelineStage } from 'mongoose';
import { UserCollection } from 'src/user/user.helper';

export const TemplateCollection = 'templates';

export const TemplateLookupFields = ['createdBy'] as const;

export const TemplateLookupName: {
  [k in (typeof TemplateLookupFields)[number]]: string;
} = {
  createdBy: 'createdByDetails',
};

export const TemplateLookup: () => {
  [k in (typeof TemplateLookupFields)[number]]: Exclude<
    PipelineStage,
    PipelineStage.Merge | PipelineStage.Out
  >[];
} = () => ({
  createdBy: [
    {
      $lookup: {
        from: UserCollection,
        as: TemplateLookupName.createdBy,
        foreignField: '_id',
        localField: 'createdBy',
      },
    },
    {
      $unwind: {
        path: `$${TemplateLookupName.createdBy}`,
        preserveNullAndEmptyArrays: true,
      },
    },
  ],
});
