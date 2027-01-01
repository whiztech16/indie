import {
  S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, CopyObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { FileStorage } from "./types";

export type R2Config = {
  accountId: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
};

const contentTypes: Record<string, string> = {
  jpg: "image/jpeg", png: "image/png", mp3: "audio/mpeg", wav: "audio/wav",
  m4a: "audio/mp4", mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm",
};

export function createR2Storage(config: R2Config) {
  const client = new S3Client({
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    region: "auto",
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    // Browser PUTs send raw files, without an SDK-generated checksum header.
    requestChecksumCalculation: "WHEN_REQUIRED",
    maxAttempts: 2,
  });
  const object = (Key: string) => ({ Bucket: config.bucket, Key });
  function metadata(key: string) {
    const ContentType = contentTypes[key.slice(key.lastIndexOf(".") + 1)];
    if (!ContentType) throw new Error("Unknown media type");
    return { ContentType, CacheControl: "private, max-age=300" };
  }

  const storage = {
    async put(key: string, data: Buffer) {
      await client.send(new PutObjectCommand({ ...object(key), ...metadata(key), Body: data }));
    },
    async remove(key: string) {
      await client.send(new DeleteObjectCommand(object(key)));
    },
    signedUrl(key: string, expiresIn: number) {
      return getSignedUrl(client, new GetObjectCommand(object(key)), { expiresIn });
    },
  } satisfies FileStorage;

  return {
    ...storage,
    async uploadUrl(key: string, size: number, expiresIn: number) {
      const command = new PutObjectCommand({
        ...object(key), ContentLength: size, ContentType: "application/octet-stream",
      });
      return getSignedUrl(client, command, {
        expiresIn, signableHeaders: new Set(["content-type", "content-length"]),
      });
    },
    async readUpload(key: string, size: number) {
      const result = await client.send(new GetObjectCommand(object(key)));
      if (!result.Body || result.ContentLength !== size || !result.ETag) {
        if (result.Body && "destroy" in result.Body) result.Body.destroy();
        throw new Error("Incomplete upload");
      }
      const bytes = await result.Body.transformToByteArray();
      if (bytes.length !== size) throw new Error("Invalid upload size");
      return { data: Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength), etag: result.ETag };
    },
    async promote(source: string, etag: string, key: string) {
      // The signed PUT can only touch staging. Copy exactly the version we inspected.
      await client.send(new CopyObjectCommand({
        ...object(key), ...metadata(key), MetadataDirective: "REPLACE",
        CopySource: `${config.bucket}/${source}`, CopySourceIfMatch: etag,
      }));
    },
    close: () => client.destroy(),
  };
}
