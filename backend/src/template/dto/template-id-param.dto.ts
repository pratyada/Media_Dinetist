import { IsValidId } from 'src/utils/decorators/is-valid-id.decorator';

export class TemplateIdParamDto {
  @IsValidId()
  templateId: string;
}
