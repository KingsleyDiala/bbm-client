import heic2any from 'heic2any';

export async function convertHeicToJpeg(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }
    const blob = await response.blob();
    const convertedBlob = await heic2any({
      blob,
      toType: 'image/jpeg',
      quality: 0.9,
    });
    // heic2any returns a Blob or an array of Blobs
    const outBlob = Array.isArray(convertedBlob)
      ? convertedBlob[0]
      : convertedBlob;
    return URL.createObjectURL(outBlob);
  } catch (error) {
    return null;
  }
}
