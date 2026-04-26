// ** React Imports
import { SyntheticEvent, useState } from 'react';

// ** MUI Imports
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import MuiTab, { TabProps } from '@mui/material/Tab';
import { styled } from '@mui/material/styles';

// ** Icons Imports
import AccountOutline from 'mdi-material-ui/AccountOutline';

// ** Demo Tabs Imports

// ** Third Party Styles Imports
import { BankOutline } from 'mdi-material-ui';
import 'react-datepicker/dist/react-datepicker.css';
import { ACL } from 'src/@core/utils/acl';
import TabAccountDetails from 'src/views/pages/settings/TabAccountDetails';
import TabProperty from 'src/views/pages/settings/TabProperty';

const Tab = styled(MuiTab)<TabProps>(({ theme }) => ({
  [theme.breakpoints.down('md')]: {
    minWidth: 100,
  },
  [theme.breakpoints.down('sm')]: {
    minWidth: 67,
  },
}));

const TabName = styled('span')(({ theme }) => ({
  lineHeight: 1.71,
  fontSize: '0.875rem',
  marginLeft: theme.spacing(2.4),
  [theme.breakpoints.down('md')]: {
    display: 'none',
  },
}));

const AccountSettings = () => {
  // ** State
  const [value, setValue] = useState<string>('property');

  const handleChange = (event: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  return (
    <Card>
      <TabContext value={value}>
        <TabList
          onChange={handleChange}
          aria-label="account-settings tabs"
          sx={{ borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}
        >
          <Tab
            value="property"
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <AccountOutline />
                <TabName>Property</TabName>
              </Box>
            }
          />
          <Tab
            value="account-details"
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <BankOutline />
                <TabName>Account Details</TabName>
              </Box>
            }
          />
        </TabList>

        <TabPanel sx={{ p: 0 }} value="property">
          <TabProperty />
        </TabPanel>
        <TabPanel sx={{ p: 0 }} value="account-details">
          <TabAccountDetails />
        </TabPanel>
      </TabContext>
    </Card>
  );
};

AccountSettings.acl = [ACL.PROPERTY.READ];

export default AccountSettings;
