import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
const {
  AWS_S3_REGION,
  AWS_S3_BUCKET_NAME,
  AWS_S3_ACCESS_KEY,
  AWS_S3_SECRET_KEY,
} = process.env;

export const s3Client = new S3Client({
  region: AWS_S3_REGION,
  credentials: {
    accessKeyId: AWS_S3_ACCESS_KEY,
    secretAccessKey: AWS_S3_SECRET_KEY,
  },
  endpoint: `https://s3.${AWS_S3_REGION}.amazonaws.com`,
  forcePathStyle: false,
  followRegionRedirects: true
});

export const createS3Command = (operation, key, body) => {
  let command;

  switch (operation) {
    case "getObject":
      command = new GetObjectCommand({
        Bucket: AWS_S3_BUCKET_NAME,
        Key: key,
      });
      break;

    case "putObject":
      command = new PutObjectCommand({
        Bucket: AWS_S3_BUCKET_NAME,
        Key: key,
        Body: body.Body,
        ContentType: body.ContentType || 'application/octet-stream',
        ContentEncoding: body.ContentEncoding,
        ACL: body.ACL || 'private',
        CacheControl: 'max-age=31536000'
      });
      break;

    case "deleteObject":
      command = new DeleteObjectCommand({
        Bucket: AWS_S3_BUCKET_NAME,
        Key: key,
      });
      break;

    case "headObject":
      command = new HeadObjectCommand({
        Bucket: AWS_S3_BUCKET_NAME,
        Key: key,
      });
      break;

    case "ListObjects":
      command = new ListObjectsV2Command({
        Bucket: AWS_S3_BUCKET_NAME,
      });
      break;

    default:
      throw new Error(`Unknown operation: ${operation}`);
  }

  return command;
};
