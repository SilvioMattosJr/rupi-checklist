import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

let s3Client: S3Client | null = null
let s3Configured: boolean | null = null

function isS3Configured(): boolean {
  if (s3Configured !== null) return s3Configured
  s3Configured = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.S3_BUCKET)
  return s3Configured
}

function getS3(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      region: process.env.AWS_REGION ?? "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "",
      },
    })
  }
  return s3Client
}

export async function generateUploadUrl(
  key: string,
  contentType: string
): Promise<string> {
  if (!isS3Configured()) {
    return `http://localhost:3000/mock-upload/${key}`
  }

  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    ContentType: contentType,
  })

  return getSignedUrl(getS3(), command, { expiresIn: 3600 })
}

export function generateS3Key(vehicleId: number): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8)
  return `checklists/${vehicleId}/${timestamp}-${random}.jpg`
}
