import { timed } from "./performance";
import path from "node:path";
import { createLocalStorage, createR2Storage, type FileStorage } from "@indie/services/storage";
import { env } from "./env";


export const FILE_URL_SECONDS = 15 * 60;

export const localStorage = createLocalStorage({
  directory: path.resolve(process.cwd(), env.LOCAL_STORAGE_DIR),
  signingSecret: env.FILE_SIGNING_SECRET,
  urlPrefix: "/api/v1/files",
});
export const r2 = env.STORAGE_DRIVER === "r2" ? createR2Storage({
  accountId: env.R2_ACCOUNT_ID,
  bucket: env.R2_BUCKET,
  accessKeyId: env.R2_ACCESS_KEY_ID,
  secretAccessKey: env.R2_SECRET_ACCESS_KEY,
}) : null;

// Existing unprefixed database keys continue to resolve on the original disk.
export const mediaPrefix = r2 ? "r2/" : "";
function driver(key: string) {
  if (!key.startsWith("r2/")) return localStorage;
  if (!r2) throw new Error("R2 storage is not configured");
  return r2;
}

export const storage: FileStorage = {
  put: (key, data) => driver(key).put(key, data),
  remove: async key => driver(key).remove(key),
  signedUrl: (key, seconds) => timed("signGet", async () => driver(key).signedUrl(key, seconds)),
};

export type StagedUpload = { key: string; etag: string; revision: string };
export async function storeMedia(key: string, data: Buffer, source?: StagedUpload) {
  if (!source) return storage.put(key, data);
  if (!r2) throw new Error("R2 storage is not configured");
  await timed("copyR2", () => r2.promote(source.key, source.etag, key));
}
