const { S3Client } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",

  endpoint: process.env.S3_ENDPOINT || "http://localhost:4566",

  forcePathStyle: true,

  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "test",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "test"
  }
});

const bucketName = process.env.S3_BUCKET || "ts-bucket";

module.exports = {
  s3,
  bucketName
};
