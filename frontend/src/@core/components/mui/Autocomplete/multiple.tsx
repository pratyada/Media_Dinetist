import { Paper, TextField } from '@mui/material';
import Autocomplete, { AutocompleteProps } from '@mui/material/Autocomplete';
import { useField } from 'formik';
import { ReactNode } from 'react';

export interface ICustomAutoCompleteMultipleProps<T = string>
  extends Omit<
    AutocompleteProps<T, true, true, true>,
    'renderInput' | 'value' | 'onChange' | 'groupBy' | 'PaperComponent'
  > {
  name: string;
  filterFields?: Array<keyof T>;
  label?: string;
  onChange: (value: T[] | null) => void;
  groupBy?: (option: T) => string;
  renderBeforeDropdown?: () => ReactNode;
  renderAfterDropdown?: () => ReactNode;
  loading?: boolean;
  withoutFormik?: boolean;
}

export default function CustomAutocompleteMultiple<T>({
  withoutFormik,
  ...props
}: ICustomAutoCompleteMultipleProps<T>) {
  if (withoutFormik) {
    return <AutocompleteWithoutFormik {...props} />;
  }

  return <AutocompleteWithFormik {...props} />;
}

function AutocompleteWithoutFormik<T = string>({
  name,
  filterFields,
  label,
  onChange,
  groupBy,
  renderBeforeDropdown,
  renderAfterDropdown,
  loading,
  ...props
}: ICustomAutoCompleteMultipleProps<T>) {
  return (
    <Autocomplete
      sx={{
        '.MuiFormHelperText-root': {
          marginLeft: 0,
        },
        mb: 4,
        width: '100%',
      }}
      isOptionEqualToValue={(option, value) => option === value}
      renderInput={(params) => (
        <TextField {...params} label={label || 'Search'} />
      )}
      onChange={(_, value) => {
        onChange(value as T[]);
      }}
      PaperComponent={({ children }) => (
        <Paper>
          {renderBeforeDropdown?.()}
          {children}
          {renderAfterDropdown?.()}
        </Paper>
      )}
      {...props}
    />
  );
}

function AutocompleteWithFormik<T>({
  name,
  filterFields,
  label,
  onChange,
  groupBy,
  renderBeforeDropdown,
  renderAfterDropdown,
  loading,
  ...props
}: ICustomAutoCompleteMultipleProps<T>) {
  const [inputProps, metaProps] = useField(name);

  return (
    <Autocomplete
      sx={{
        '.MuiFormHelperText-root': {
          marginLeft: 0,
        },
        mb: 4,
        width: '100%',
      }}
      value={inputProps.value}
      isOptionEqualToValue={(option, value) => option === value}
      renderInput={(params) => (
        <TextField
          {...params}
          error={!!(metaProps?.error && metaProps?.touched)}
          helperText={metaProps?.touched ? metaProps?.error : undefined}
          label={label || 'Search'}
        />
      )}
      onChange={(_, value) => {
        onChange(value as T[]);
      }}
      PaperComponent={({ children }) => (
        <Paper>
          {renderBeforeDropdown?.()}
          {children}
          {renderAfterDropdown?.()}
        </Paper>
      )}
      {...props}
    />
  );
}
