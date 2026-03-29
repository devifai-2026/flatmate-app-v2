import { IMGBB_API_KEY } from '../utils/constants';

export async function uploadImage(uri) {
  const formData = new FormData();
  const filename = uri.split('/').pop();
  const ext = filename.split('.').pop();
  formData.append('image', { uri, name: filename, type: `image/${ext}` });
  formData.append('key', IMGBB_API_KEY);

  const res = await fetch('https://api.imgbb.com/1/upload', {
    method: 'POST',
    body: formData,
  });
  const data = await res.json();
  if (!data.success) throw new Error('Upload failed');
  return data.data.display_url;
}
