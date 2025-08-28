"use server";

import { ListResumesResponse, SignedURLResponse } from "@/libs/action.types";
import {
  S3Client,
  PutObjectCommand,
  ListObjectVersionsCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { revalidatePath } from "next/cache";

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const bucket = process.env.AWS_BUCKET_NAME;

const allowedFileTypes = ["application/pdf"];

const maxFileSize = 1024 * 1024 * 10; // 10 MB

type GetSignedURLParams = {
  fileType: string;
  fileSize: number;
  checksum: string;
};

export async function getUploadUrl({
  fileType,
  fileSize,
  checksum,
}: GetSignedURLParams): Promise<SignedURLResponse> {
  if (!allowedFileTypes.includes(fileType)) {
    return { failure: "File type not allowed" };
  } else if (!bucket) {
    return { failure: "Bucket name not configured" };
  } else if (fileSize > maxFileSize) {
    return { failure: "File size exceeds limit" };
  }
  try {
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: "resume.pdf",
      ContentType: fileType,
      ContentLength: fileSize,
      ChecksumSHA256: checksum,
    });
    const url = await getSignedUrl(s3, command, { expiresIn: 60 });
    return { success: { url } };
  } catch (error) {
    console.log(error);
    return { failure: "Could not generate signed URL" };
  }
}
// List Resumes (versions)
export async function listResumes(): Promise<ListResumesResponse> {
  const { Versions } = await s3.send(
    new ListObjectVersionsCommand({ Bucket: bucket, Prefix: "resume.pdf" })
  );
  return Versions || [];
}

// Delete latest resume (mark as deleted)
export async function deleteLatestResume() {
  const versions = await listResumes();
  if (!versions.length) return { success: false, message: "No resume found" };

  const latest = versions[0]; // first is latest
  await s3.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: "resume.pdf",
      VersionId: latest.VersionId,
    })
  );

  revalidatePath("/");
  revalidatePath("/history");
  return { success: true, message: "Latest resume deleted" };
}
