import { Paper, TextField } from '@mui/material';
import Autocomplete, { AutocompleteProps } from '@mui/material/Autocomplete';
import { useField } from 'formik';
import { ReactNode } from 'react';

export interface ICustomAutoCompleteProps<V>
  extends Omit<
    AutocompleteProps<V, false, true, false>,
    'renderInput' | 'value' | 'onChange' | 'groupBy' | 'PaperComponent'
  > {
  options: V[];
  name: string;
  filterFields?: Array<keyof V>;
  label?: string;
  onChange: (value: V | null) => void;
  groupBy?: (option: V) => string;
  renderBeforeDropdown?: () => ReactNode;
  renderAfterDropdown?: () => ReactNode;
  loading?: boolean;
  withoutFormik?: boolean;
}

export default function CustomAutocomplete<V>({
  withoutFormik,
  ...props
}: ICustomAutoCompleteProps<V>) {
  if (withoutFormik) {
    return <AutocompleteWithoutFormik {...props} />;
  }

  return <AutocompleteWithFormik {...props} />;
}

function AutocompleteWithoutFormik<V>({
  name,
  filterFields,
  label,
  onChange,
  groupBy,
  renderBeforeDropdown,
  renderAfterDropdown,
  loading,
  ...props
}: ICustomAutoCompleteProps<V>) {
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
      filterOptions={
        filterFields && filterFields.length > 0
          ? (_, state) => {
              return props.options.filter(
                (optionItem) =>
                  filterFields.filter((field) =>
                    (optionItem[field] as string)
                      .toString()
                      .toLowerCase()
                      .includes(state.inputValue.toLowerCase()),
                  ).length > 0,
              );
            }
          : undefined
      }
      renderInput={(params) => (
        <TextField {...params} label={label || 'Search'} />
      )}
      onChange={(_, value) => {
        onChange(value);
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

function AutocompleteWithFormik<V>({
  name,
  filterFields,
  label,
  onChange,
  groupBy,
  renderBeforeDropdown,
  renderAfterDropdown,
  loading,
  ...props
}: ICustomAutoCompleteProps<V>) {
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
      filterOptions={
        filterFields && filterFields.length > 0
          ? (_, state) => {
              return props.options.filter(
                (optionItem) =>
                  filterFields.filter((field) =>
                    (optionItem[field] as string)
                      .toString()
                      .toLowerCase()
                      .includes(state.inputValue.toLowerCase()),
                  ).length > 0,
              );
            }
          : undefined
      }
      renderInput={(params) => (
        <TextField
          {...params}
          error={!!(metaProps?.error && metaProps?.touched)}
          helperText={metaProps?.touched ? metaProps?.error : undefined}
          label={label || 'Search'}
        />
      )}
      onChange={(_, value) => {
        onChange(value);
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
