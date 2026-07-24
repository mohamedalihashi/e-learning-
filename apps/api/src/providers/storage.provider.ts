export type StoredAsset = {
  url: string;
  providerId: string;
  mimeType: string;
  sizeBytes: number;
};

export interface StorageProvider {
  createSignedUpload(params: { folder: string; mimeType: string; sizeBytes: number }): Promise<StoredAsset>;
  createPrivateReadUrl(providerId: string, expiresInSeconds: number): Promise<string>;
}
