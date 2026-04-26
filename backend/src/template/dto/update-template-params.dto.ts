import { IsValidId } from 'src/utils/decorators/is-valid-id.decorator';

export class UpdateTemplateParams {
  @IsValidId({ message: 'Invalid id' })
  id: string;
}
