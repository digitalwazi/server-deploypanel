import { createHash, createHmac } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const artifactPath = process.argv[2];
const secret = process.env.DEPLOYPANEL_RELEASE_SIGNING_SECRET;

if (!artifactPath || !secret) {
  console.error("Usage: DEPLOYPANEL_RELEASE_SIGNING_SECRET=... node scripts/sign-release.mjs dist/deploypanel-x.y.z.tar.gz");
  process.exit(1);
}

const artifact = await readFile(artifactPath);
const checksum = createHash("sha256").update(artifact).digest("hex");
const signature = createHmac("sha256", secret).update(artifact).digest("base64url");
const manifest = {
  artifact: path.basename(artifactPath),
  checksumSha256: checksum,
  signature,
  signedAt: new Date().toISOString()
};

await writeFile(`${artifactPath}.manifest.json`, JSON.stringify(manifest, null, 2));
console.log(`Signed ${artifactPath}`);
