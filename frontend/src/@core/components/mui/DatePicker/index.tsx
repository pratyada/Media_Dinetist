import {
  MobileDatePicker,
  MobileDatePickerProps,
} from '@mui/x-date-pickers/MobileDatePicker';
import dayjs, { Dayjs } from 'dayjs';
import { useField } from 'formik';

function CustomDatePickerWithFormik({
  name,
  ...props
}: MobileDatePickerProps<Dayjs> & { name: string }) {
  const [inputProps, metaProps, helperProps] = useField(name);

  return (
    <MobileDatePicker
      {...inputProps}
      value={inputProps.value ? dayjs(inputProps.value) : null}
      onChange={(value) => {
        helperProps.setValue(value?.toDate().toISOString());
      }}
      format="DD/MM/YYYY"
      slotProps={{
        textField: {
          fullWidth: true,
          variant: 'outlined',
          error: !!(metaProps.touched && metaProps.error),
          helperText: !!(metaProps.touched && metaProps.error)
            ? metaProps.error
            : undefined,
        },
      }}
      {...props}
    />
  );
}

function CustomDatePickerWithoutFormik({
  ...props
}: MobileDatePickerProps<Dayjs> & { name?: string }) {
  return (
    <MobileDatePicker
      format="DD/MM/YYYY"
      slotProps={{
        textField: {
          fullWidth: true,
          variant: 'outlined',
        },
      }}
      {...props}
    />
  );
}

export default function CustomDatePicker({
  withoutFormik,
  ...props
}: MobileDatePickerProps<Dayjs> & { name?: string; withoutFormik?: boolean }) {
  if (!withoutFormik && props.name) {
    return <CustomDatePickerWithFormik {...props} name={props.name} />;
  }

  return <CustomDatePickerWithoutFormik {...props} />;
}
