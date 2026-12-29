import { createHmac, timingSafeEqual } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FileStorage } from "./types";

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const KEY_PATTERN = new RegExp(`^${UUID}/(cover|snippet|clip|photo|video)/${UUID}\\.(jpg|png|mp3|wav|m4a|mp4|mov|webm)$`);
const SIG_PATTERN = /^[0-9a-f]{64}$/i;

export type LocalStorageConfig = {
  directory: string;
  signingSecret: string;
  urlPrefix: string;
};

export type LocalStorage = FileStorage & {
  pathFor(key: string): string;
  verify(key: string, expires: number, signature: string): boolean;
};

export function createLocalStorage(config: LocalStorageConfig): LocalStorage {
  const root = path.resolve(config.directory);

  function pathFor(key: string): string {
    if (!KEY_PATTERN.test(key)) throw new Error("Invalid storage key");
    const full = path.join(root, key);
    if (!full.startsWith(root + path.sep)) throw new Error("Invalid storage key");
    return full;
  }

  function sign(key: string, expires: number): string {
    return createHmac("sha256", config.signingSecret).update(`${key}.${expires}`).digest("hex");
  }

  return {
    pathFor,
    async put(key, data) {
      const full = pathFor(key);
      await mkdir(path.dirname(full), { recursive: true });
      await writeFile(full, data, { flag: "wx" });
    },
    async remove(key) {
      await rm(pathFor(key), { force: true });
    },
    signedUrl(key, expiresInSeconds) {
      const expires = Math.floor(Date.now() / 1000) + expiresInSeconds;
      return `${config.urlPrefix}/${key}?expires=${expires}&sig=${sign(key, expires)}`;
    },
    verify(key, expires, signature) {
      if (!KEY_PATTERN.test(key)) return false;
      if (!Number.isInteger(expires) || expires < Date.now() / 1000) return false;
      if (!SIG_PATTERN.test(signature)) return false;
      const expected = Buffer.from(sign(key, expires), "hex");
      const given = Buffer.from(signature, "hex");
      return given.length === expected.length && timingSafeEqual(given, expected);
    },
  };
}