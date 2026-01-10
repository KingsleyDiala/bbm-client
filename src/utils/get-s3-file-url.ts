export function getS3FileUrl(params: {
  bucket: string;
  region: string;
  fileName: string;
}): string {
  return `https://${params.bucket}.s3.${
    params.region
  }.amazonaws.com/${encodeURIComponent(params.fileName)}`;
}
