import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { AwsClient } from "aws4fetch";

const FOLDER = path.join(process.cwd(), ".uploads");

function bucket() {
  const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
  if (!S3_ENDPOINT || !S3_REGION || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    if (process.env.NODE_ENV === "production") throw new Error("Object storage is not set up. Set the S3_ variables.");
    return null;
  }
  const client = new AwsClient({
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
    region: S3_REGION,
    service: "s3",
  });
  return async (key: string, method: "GET" | "PUT" | "DELETE", body?: Uint8Array<ArrayBuffer>) => {
    const { url, headers } = await client.sign(`${S3_ENDPOINT.replace(/\/$/, "")}/${S3_BUCKET}/attachments/${key}`, { method });
    return fetch(url, { method, headers, body, cache: "no-store" });
  };
}

async function refuse(action: string, response: Response): Promise<never> {
  throw new Error(`Object storage could not ${action} the file (${response.status}): ${(await response.text()).slice(0, 300)}`);
}

export async function putFile(key: string, data: Uint8Array<ArrayBuffer>) {
  const request = bucket();
  if (!request) {
    await mkdir(FOLDER, { recursive: true });
    await writeFile(path.join(FOLDER, key), data);
    return;
  }
  const response = await request(key, "PUT", data);
  if (!response.ok) await refuse("save", response);
}

export async function getFile(key: string): Promise<BodyInit | null> {
  const request = bucket();
  if (!request) return readFile(path.join(FOLDER, key)).then((data) => new Uint8Array(data), () => null);
  const response = await request(key, "GET");
  if (response.status === 404) return null;
  if (!response.ok) await refuse("read", response);
  return response.body;
}

export async function deleteFile(key: string) {
  const request = bucket();
  if (!request) return rm(path.join(FOLDER, key), { force: true });
  const response = await request(key, "DELETE");
  if (!response.ok && response.status !== 404) await refuse("delete", response);
}
