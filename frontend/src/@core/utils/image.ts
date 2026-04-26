import Resizer from 'react-image-file-resizer';

export const resizeFile = (file: File): Promise<File> =>
  new Promise((resolve) => {
    Resizer.imageFileResizer(
      file,
      1920,
      1080,
      'JPEG',
      75,
      0,
      (file) => {
        resolve(file as File);
      },
      'file',
    );
  });
