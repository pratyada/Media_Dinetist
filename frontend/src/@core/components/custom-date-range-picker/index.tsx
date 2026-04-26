import { Box, Popover, useTheme } from '@mui/material';
import dayjs from 'dayjs';
import { ReactNode, useState } from 'react';
import { DateRangePicker } from 'react-date-range';
import { formatDate } from 'src/@core/utils/format';
import CustomButton from '../mui/Button';

export default function CustomDateRangePicker({
  endDate,
  setEndDate,
  setStartDate,
  startDate,
  separator,
  label,
}: {
  startDate?: string;
  endDate?: string;
  setStartDate: (date?: string) => void;
  setEndDate: (date?: string) => void;
  separator?: ReactNode;
  label: ReactNode;
}) {
  const theme = useTheme();
  const [dateRangeModal, setDateRangeModal] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  return (
    <>
      <CustomButton
        variant="contained"
        onClick={(event) => {
          setDateRangeModal(true);
          setAnchorEl(anchorEl ? null : event.currentTarget);
        }}
      >
        {label}: {startDate ? formatDate(startDate) : '-'} {separator ?? '-'}{' '}
        {endDate ? formatDate(endDate) : '-'}
      </CustomButton>
      <Popover
        open={dateRangeModal}
        anchorEl={anchorEl}
        onClose={() => {
          setDateRangeModal(false);
          setAnchorEl(null);
        }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        <Box>
          <DateRangePicker
            ranges={[
              {
                key: 'selection',
                color: theme.palette.primary.main,
                startDate: startDate ? dayjs(startDate).toDate() : undefined,
                endDate: endDate ? dayjs(endDate).toDate() : undefined,
              },
            ]}
            direction="vertical"
            onChange={(value) => {
              setStartDate(value.selection.startDate?.toISOString());
              setEndDate(value.selection.endDate?.toISOString());
            }}
          />
        </Box>
      </Popover>
    </>
  );
}
