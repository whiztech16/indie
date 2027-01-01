export type FileStorage = {
  put(key: string, data: Buffer): Promise<void>;
  remove(key: string): Promise<void>;
  signedUrl(key: string, expiresInSeconds: number): string | Promise<string>;
};
