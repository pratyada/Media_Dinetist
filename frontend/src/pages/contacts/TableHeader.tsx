// ** MUI Imports
import { Tooltip, styled } from '@mui/material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import axios from 'axios';
import { UploadBox } from 'mdi-material-ui';
import toast from 'react-hot-toast';
import CustomButton from 'src/@core/components/mui/Button';
import { ACL } from 'src/@core/utils/acl';
import useImportCustomer from 'src/hooks/mutation/customer/useImportCustomers';
import useFetchUploadURL from 'src/hooks/mutation/customer/useUploadCustomerFile';
import { useAuth } from 'src/hooks/useAuth';

// ** Icons Imports

interface TableHeaderProps {
  toggle: () => void;
}

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

const TableHeader = (props: TableHeaderProps) => {
  // ** Props
  const { toggle } = props;

  const auth = useAuth();

  const { mutate: getUploadURL, isPending: getUploadURLPending } =
    useFetchUploadURL();
  const { mutate: importCustomer, isPending: importCustomerLoading } =
    useImportCustomer();

  return (
    <Box
      sx={{
        p: 5,
        pb: 3,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'flex-end',
      }}
    >
      <Tooltip title="Comming Soon" placement="top">
        <CustomButton
          sx={{ mr: 4, mb: 2 }}
          component="label"
          role={undefined}
          variant="outlined"
          tabIndex={-1}
          startIcon={<UploadBox />}
          loading={getUploadURLPending || importCustomerLoading}
          disabled={!auth.user?.acls.includes(ACL.CONTACT.ADD)}
        >
          Upload file
          <VisuallyHiddenInput
            type="file"
            accept="text/csv"
            onChange={(e) => {
              if (
                e.target.files &&
                e.target.files.length > 0 &&
                e.target.files[0].type === 'text/csv'
              ) {
                const file = e.target.files?.[0];

                if (!file) {
                  return;
                }

                getUploadURL({
                  onSuccess: async (res) => {
                    await axios.put(res.data.s3Link, file, {
                      headers: { 'Content-Type': file.type },
                    });

                    importCustomer({
                      data: {
                        path: res.data.path,
                      },
                      onSuccess: (res) => {
                        toast.success(res.data.message);
                        window.location.reload();
                      },
                    });
                  },
                });
              }
            }}
          />
        </CustomButton>
      </Tooltip>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
        <Button
          sx={{ mb: 2 }}
          onClick={toggle}
          variant="contained"
          disabled={!auth.user?.acls.includes(ACL.CONTACT.ADD)}
        >
          Add Contact
        </Button>
      </Box>
    </Box>
  );
};

export default TableHeader;
