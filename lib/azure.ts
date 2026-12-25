import { TableClient, TableServiceClient } from "@azure/data-tables";
import { BlobServiceClient } from "@azure/storage-blob";

export const TABLES = {
  topics: "topics",
  questions: "questions",
  games: "games",
  players: "players",
} as const;

export const PHOTO_CONTAINER = "questionphotos";

export function getConnectionString(): string {
  return (
    process.env.AZURE_STORAGE_CONNECTION_STRING || "UseDevelopmentStorage=true"
  );
}

export function getBlobPublicBaseUrl(): string {
  return (
    process.env.AZURE_STORAGE_BLOB_PUBLIC_URL ||
    "http://127.0.0.1:10000/devstoreaccount1"
  );
}

export function getTableClient(tableName: string): TableClient {
  return TableClient.fromConnectionString(getConnectionString(), tableName, {
    allowInsecureConnection: true,
  });
}

export function getTableServiceClient(): TableServiceClient {
  return TableServiceClient.fromConnectionString(getConnectionString(), {
    allowInsecureConnection: true,
  });
}

export function getBlobServiceClient(): BlobServiceClient {
  return BlobServiceClient.fromConnectionString(getConnectionString());
}

export function photoUrl(blobName: string | null | undefined): string | null {
  if (!blobName) return null;
  return `${getBlobPublicBaseUrl()}/${PHOTO_CONTAINER}/${blobName}`;
}
