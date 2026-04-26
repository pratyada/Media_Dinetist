import { TextField, TextFieldProps, styled } from '@mui/material';
import { useField } from 'formik';

const StyledTextField = styled(TextField)(() => ({
  '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
    display: 'none',
  },
  '& input[type=number]': {
    MozAppearance: 'textfield',
  },
}));

function TextFieldWithoutFormik(props: TextFieldProps) {
  return <StyledTextField fullWidth {...props} />;
}

function TextFieldWithFormik({
  name,
  ...props
}: TextFieldProps & { name: string }) {
  const [inputProps, metaProps, helperProps] = useField(name);

  return (
    <StyledTextField
      fullWidth
      {...inputProps}
      {...props}
      InputLabelProps={{
        shrink: !!inputProps.value || !!props.value,
        ...props.InputLabelProps,
      }}
      error={!!(metaProps.touched && metaProps.error)}
      helperText={
        !!(metaProps.touched && metaProps.error) ? metaProps.error : undefined
      }
    />
  );
}

export default function CustomTextField({
  withoutFormik,
  ...props
}: TextFieldProps & { name?: string; withoutFormik?: boolean }) {
  if (!withoutFormik && props.name) {
    return <TextFieldWithFormik {...props} name={props.name} />;
  }

  return <TextFieldWithoutFormik {...props} />;
}
