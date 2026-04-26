// React Imports
import { useState } from 'react';

// MUI Imports
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// Third-party Imports
import { UploadBoxOutline } from 'mdi-material-ui';
import { useDropzone } from 'react-dropzone';

type FileProp = {
  name: string;
  type: string;
  size: number;
};

const FileUploaderSingle = ({
  label,
  setValue,
  value,
}: {
  label?: string;
  value?: File;
  setValue?: (file: File) => void;
}) => {
  // States
  const [file, setFile] = useState<File | undefined>(value);

  // Hooks
  const { getRootProps, getInputProps } = useDropzone({
    multiple: false,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
    },
    onDrop: (acceptedFiles: File[]) => {
      setFile(acceptedFiles[0]);
      setValue?.(acceptedFiles[0]);
    },
  });

  return (
    <Box {...getRootProps({ className: 'dropzone' })}>
      <input {...getInputProps()} />
      {file ? (
        <img
          key={file.name}
          alt={file.name}
          className="single-file-image"
          src={URL.createObjectURL(file as any)}
        />
      ) : (
        <div className="content">
          <Avatar variant="rounded" className="bs-12 is-12 mbe-9">
            <UploadBoxOutline />
          </Avatar>
          <Typography variant="h4" className="mbe-2.5">
            {label ?? 'Drop file here or click to upload.'}
          </Typography>
          <Typography color="text.secondary">
            Drop file here or click{' '}
            <a
              href="/"
              onClick={(e) => e.preventDefault()}
              className="text-textPrimary no-underline"
            >
              browse
            </a>{' '}
            thorough your machine
          </Typography>
        </div>
      )}
    </Box>
  );
};

export default FileUploaderSingle;
