import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  SelectProps,
} from '@mui/material';
import { useField } from 'formik';

export interface ICustomSelectProps<T> extends SelectProps {
  options: T[];
  getOptionValue: (option: T) => string | number;
  getOptionLabel: (option: T) => string | number;
  isOptionDisabled?: (option: T) => boolean;
}

function CustomSelectWithoutFormik<T>({
  options,
  getOptionValue,
  getOptionLabel,
  isOptionDisabled,
  ...props
}: ICustomSelectProps<T>) {
  return (
    <FormControl fullWidth>
      <InputLabel shrink={!!props.value}>{props.label}</InputLabel>
      <Select fullWidth notched={!!props.value} {...props}>
        {options.map((option, index) => (
          <MenuItem
            key={index}
            value={getOptionValue(option)}
            disabled={isOptionDisabled?.(option)}
          >
            {getOptionLabel(option)}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

function CustomSelectWithFormik<T>({
  name,
  options,
  getOptionValue,
  getOptionLabel,
  isOptionDisabled,
  ...props
}: ICustomSelectProps<T> & {
  name: string;
}) {
  const [inputProps, metaProps, helperProps] = useField(name);

  return (
    <FormControl fullWidth error={!!(metaProps.touched && metaProps.error)}>
      <InputLabel shrink={!!inputProps.value}>{props.label}</InputLabel>
      <Select fullWidth notched={!!inputProps.value} {...inputProps} {...props}>
        {options.map((option, index) => (
          <MenuItem
            key={index}
            value={getOptionValue(option)}
            disabled={isOptionDisabled?.(option)}
          >
            {getOptionLabel(option)}
          </MenuItem>
        ))}
      </Select>
      {!!(metaProps.touched && metaProps.error) && (
        <FormHelperText sx={{ color: 'error.main' }}>
          {metaProps.error}
        </FormHelperText>
      )}
    </FormControl>
  );
}

export default function CustomSelect<T>({
  withoutFormik,
  name,
  ...props
}: ICustomSelectProps<T> & {
  name?: string;
  withoutFormik?: boolean;
}) {
  if (!withoutFormik && name) {
    return <CustomSelectWithFormik {...props} name={name} />;
  }

  return <CustomSelectWithoutFormik {...props} />;
}
