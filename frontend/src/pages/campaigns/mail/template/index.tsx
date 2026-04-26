import {
  Card,
  CardContent,
  CardHeader,
  Grid,
  IconButton,
  Typography,
} from '@mui/material';
import {
  DataGrid,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarExport,
} from '@mui/x-data-grid';
import { PencilOutline, Send, TrashCan } from 'mdi-material-ui';
import { useState } from 'react';
import toast from 'react-hot-toast';
import ConfirmationModal, {
  IConfirmationModal,
} from 'src/@core/components/modals/ConfirmationModal';
import CustomTextField from 'src/@core/components/mui/TextField';
import { ACL } from 'src/@core/utils/acl';
import { formatDate } from 'src/@core/utils/format';
import { ICustomModal } from 'src/@core/utils/types';
import useDeleteTemplate from 'src/hooks/mutation/template/useDeleteTemplate';
import useFetchTemplates, {
  IFetchTemplates,
  ITemplate,
} from 'src/hooks/query/template/useFetchTemplates';
import { useAuth } from 'src/hooks/useAuth';
import SendTemplateModal from './SendTemplateModal';
import TableHeader from './TableHeader';
import TemplateDrawer, { ITemplateDrawerStateType } from './TemplateDrawer';

const Mail = () => {
  const auth = useAuth();
  const [filter, setFilter] = useState<IFetchTemplates>({
    search: '',
  });

  const [sendTemplateModal, setSendTemplateModal] = useState<
    ICustomModal<ITemplate>
  >({
    open: false,
  });

  const {
    data: templates,
    isFetching: templatesLoading,
    refetch: refetchTemplates,
  } = useFetchTemplates(filter);

  const { mutate: deleteTemplate, isPending: deleteTemplateLoading } =
    useDeleteTemplate();

  const [templateDrawer, setTemplateDrawer] =
    useState<ITemplateDrawerStateType>({
      open: false,
      action: 'create',
    });

  const [confirmationModal, setConfirmationModal] =
    useState<IConfirmationModal>({
      open: false,
    });

  return (
    <Card>
      <Grid item xs={12}>
        <Card>
          <CardHeader title="Search Filters" />
          <CardContent>
            <Grid container spacing={6}>
              <Grid item sm={4} xs={12}>
                <CustomTextField
                  withoutFormik
                  name="search"
                  value={filter.search}
                  onChange={(e) => {
                    setFilter((old) => ({ ...old, search: e.target.value }));
                  }}
                  label="Search"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
      <TableHeader
        toggle={() => {
          setTemplateDrawer({
            open: true,
            action: 'create',
            fn: {
              onSuccess: async () => {
                await refetchTemplates();
              },
            },
          });
        }}
      />
      <DataGrid
        autoHeight
        loading={templatesLoading}
        rows={templates?.data ?? []}
        getRowId={(row) => row._id}
        slots={{
          toolbar: () => (
            <GridToolbarContainer>
              <GridToolbarColumnsButton />
              <GridToolbarExport />
            </GridToolbarContainer>
          ),
        }}
        columns={[
          {
            minWidth: 120,
            sortable: false,
            field: 'actions',
            headerName: 'Actions',
            renderCell: ({ row }: { row: ITemplate }) => (
              <>
                <IconButton
                  size="small"
                  disabled={!auth.user?.acls.includes(ACL.TEMPLATE.UPDATE)}
                  onClick={() => {
                    setTemplateDrawer({
                      open: true,
                      action: 'edit',
                      data: row,
                      fn: {
                        onSuccess: async () => {
                          await refetchTemplates();
                        },
                      },
                    });
                  }}
                >
                  <PencilOutline fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  disabled={!auth.user?.acls.includes(ACL.TEMPLATE.SEND)}
                  onClick={() => {
                    setSendTemplateModal({
                      open: true,
                      data: row,
                    });
                  }}
                >
                  <Send fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  disabled={!auth.user?.acls.includes(ACL.TEMPLATE.DELETE)}
                  onClick={() => {
                    setConfirmationModal({
                      open: true,
                      data: {
                        onCancel: () => {
                          setConfirmationModal({
                            open: false,
                          });
                        },
                        onOk: () => {
                          deleteTemplate({
                            id: row._id,
                            onSuccess: (res) => {
                              refetchTemplates();
                              toast.success(res.message);
                              setConfirmationModal({
                                open: false,
                              });
                            },
                          });
                        },
                        okText: 'Yes',
                        cancelText: 'Cancel',
                        onOkLoading: deleteTemplateLoading,
                        message: `Are you sure you want to delete template: ${row.name}`,
                        title: 'Confirm Action',
                      },
                    });
                  }}
                  color="error"
                >
                  <TrashCan fontSize="small" />
                </IconButton>
              </>
            ),
          },
          {
            headerName: 'Name',
            field: 'name',
            disableColumnMenu: true,
            minWidth: 250,
          },
          {
            headerName: 'Subject',
            field: 'subject',
            disableColumnMenu: true,
            minWidth: 250,
          },
          {
            headerName: 'Created By',
            field: 'createdBy',
            disableColumnMenu: true,
            minWidth: 150,
            renderCell: ({ row }: { row: ITemplate }) => (
              <Typography>
                {[
                  row.createdByDetails?.firstName,
                  row.createdByDetails?.lastName,
                ]
                  .filter((i) => !!i)
                  .join(' ')}
              </Typography>
            ),
          },
          {
            headerName: 'Created At',
            field: 'createdAt',
            disableColumnMenu: true,
            minWidth: 150,
            renderCell: ({ row }: { row: ITemplate }) => (
              <Typography>{formatDate(row.createdAt)}</Typography>
            ),
          },
        ]}
        paginationMode="server"
        paginationModel={{
          page: (templates?.curPage || 1) - 1,
          pageSize: templates?.limit ?? 20,
        }}
        pageSizeOptions={[
          {
            label: '5',
            value: 5,
          },
          {
            label: '20',
            value: 20,
          },
          {
            label: '50',
            value: 50,
          },
          {
            label: '100',
            value: 100,
          },
        ]}
        onPaginationModelChange={(model) => {
          setFilter((old) => ({
            ...old,
            page: model.page + 1,
            limit: model.pageSize,
          }));
        }}
        rowCount={templates?.records ?? 0}
      />

      {confirmationModal.open && (
        <ConfirmationModal
          modal={confirmationModal}
          setModal={setConfirmationModal}
        />
      )}
      <TemplateDrawer state={templateDrawer} setState={setTemplateDrawer} />
      {sendTemplateModal.open && (
        <SendTemplateModal
          sendTemplateModal={sendTemplateModal}
          setSendTemplateModal={setSendTemplateModal}
        />
      )}
    </Card>
  );
};

Mail.acl = [ACL.TEMPLATE.READ];

export default Mail;
