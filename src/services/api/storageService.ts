import { httpClient } from './httpClient';

export interface UploadedBlobResult {
  blobPath: string;
  readSasUrl: string;
  fileName: string;
  sizeBytes: number;
}

export async function uploadMediaFile(
  file: File,
  containerKey: 'videos' | 'materials' | 'thumbnails'
): Promise<UploadedBlobResult> {
  const form = new FormData();
  form.append('file', file);
  const { data } = await httpClient.post<UploadedBlobResult>(
    `/storage/upload/${containerKey}`,
    form,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    }
  );
  return data;
}
