require("dotenv").config();

const { S3Client, HeadBucketCommand } = require("@aws-sdk/client-s3");
const { bucketName } = require("./s3");

const s3 = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  endpoint: process.env.S3_ENDPOINT || "http://localhost:4566",
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "test",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "test"
  }
});

async function testConnection() {
  try {
    await s3.send(new HeadBucketCommand({ Bucket: bucketName }));

    console.log("SUCCESS: My Drive connected to LocalStack!");
    console.log(`Bucket: ${bucketName}`);
  } catch (error) {
    console.error("S3 CONNECTION FAILED:");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    s3.destroy();
  }
}

testConnection();
