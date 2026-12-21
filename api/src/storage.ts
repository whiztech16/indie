import path from "node:path";
import { createLocalStorage } from "@indie/services/storage";
import { env } from "./env";

if (env.STORAGE_DRIVER !== "local") {
  throw new Error("Only the local storage driver is built so far");
}

export const FILE_URL_SECONDS = 15 * 60;

export const storage = createLocalStorage({
  directory: path.resolve(process.cwd(), env.LOCAL_STORAGE_DIR),
  signingSecret: env.FILE_SIGNING_SECRET,
  urlPrefix: "/api/v1/files",
});