import { Box, FormHelperText, Typography } from '@mui/material';
import { Editor, IAllProps } from '@tinymce/tinymce-react';
import { useField } from 'formik';
import { axiosInstance } from 'src/configs/api';

export interface HtmlEditorTypes extends IAllProps {
  label?: string;
  name: string;
}

const HtmlEditor = ({ label, name, ...editorProps }: HtmlEditorTypes) => {
  const [inputProps, metaProps, helperProps] = useField(name);
  const error = !!(metaProps.touched && metaProps.error);

  return (
    <>
      <Box
        sx={{
          position: 'relative',
          border: error ? '1px solid #d32f2f' : '',
          width: '100%',
          height: '100%',
        }}
      >
        {label && <Typography>{label}</Typography>}
        <Editor
          {...editorProps}
          {...inputProps}
          value={inputProps.value}
          onEditorChange={(newValue) => {
            helperProps.setValue(newValue);
          }}
          init={{
            width: '100%',
            height: '100%',
            menubar: true,
            plugins:
              'advcode a11ychecker autocorrect autolink emoticons link linkchecker lists mergetags powerpaste imagetools',
            toolbar:
              'undo redo | styles | bold italic forecolor backcolor | link image emoticons mergetags | align bullist numlist | spellcheckdialog a11ycheck | code removeformat',
            images_upload_handler: async function (blobInfo) {
              const formData = new FormData();
              formData.append('file', blobInfo.blob());
              const response = await axiosInstance.post(
                `/template/file`,
                formData,
              );
              return response.data.data.url;
            },
          }}
          tinymceScriptSrc="/tinymce/tinymce.min.js"
        />
      </Box>
      {error && (
        <FormHelperText error sx={{ mt: 5 }}>
          {metaProps.error}
        </FormHelperText>
      )}
    </>
  );
};

export default HtmlEditor;
