import { createHmac, randomUUID } from "node:crypto";
import { createReadStream, existsSync, readFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";

const port = Number(process.env.PORT || 4010);
const signingSecret = process.env.DEPLOYPANEL_LICENSE_SIGNING_SECRET;
const releaseDir = process.env.DEPLOYPANEL_RELEASE_DIR || "dist";

if (!signingSecret) {
  console.warn("DEPLOYPANEL_LICENSE_SIGNING_SECRET is not set.");
}

const licenses = loadLicenseCatalog();

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/v1/licenses/activate") {
    const body = await readJSON(req);
    const license = licenses.get(body.licenseKey);

    if (!license) {
      return writeJSON(res, 404, {
        status: "invalid",
        message: "License key not found"
      });
    }

    const activation = {
      activationId: randomUUID(),
      licenseKey: body.licenseKey,
      domain: body.domain,
      fingerprint: body.fingerprint,
      issuedAt: new Date().toISOString(),
      license
    };

    return writeJSON(res, 200, {
      token: signPayload(activation),
      activation
    });
  }

  if (req.method === "POST" && req.url === "/v1/licenses/check") {
    const body = await readJSON(req);
    const license = licenses.get(body.licenseKey);

    if (!license) {
      return writeJSON(res, 404, {
        status: "invalid"
      });
    }

    return writeJSON(res, 200, {
      status: license.status,
      plan: license.plan,
      maxServers: license.maxServers,
      maxClients: license.maxClients,
      whiteLabel: license.whiteLabel,
      updatesUntil: license.updatesUntil,
      checkedAt: new Date().toISOString()
    });
  }

  if (req.method === "GET" && req.url === "/v1/updates/stable") {
    return writeJSON(res, 200, {
      product: "deploypanel",
      channel: "stable",
      version: "0.1.0",
      minimumPanelVersion: "0.1.0",
      notesUrl: "https://deploypanel.example/releases/0.1.0",
      artifacts: []
    });
  }

  if (req.method === "POST" && req.url === "/v1/releases/download-token") {
    const body = await readJSON(req);
    const license = licenses.get(body.licenseKey);

    if (!license || license.status !== "active") {
      return writeJSON(res, 403, {
        status: "denied"
      });
    }

    const tokenPayload = {
      licenseKey: body.licenseKey,
      artifact: body.artifact || "deploypanel-0.1.0.tar.gz",
      expiresAt: Date.now() + 1000 * 60 * 15
    };

    return writeJSON(res, 200, {
      token: signPayload(tokenPayload),
      expiresInSeconds: 900
    });
  }

  if (req.method === "GET" && req.url?.startsWith("/v1/releases/download?")) {
    const url = new URL(req.url, "http://localhost");
    const token = url.searchParams.get("token");
    const payload = verifyPayload(token);

    if (!payload || Date.now() > payload.expiresAt) {
      return writeJSON(res, 403, {
        status: "denied"
      });
    }

    const artifactPath = path.resolve(releaseDir, path.basename(payload.artifact));
    if (!existsSync(artifactPath)) {
      return writeJSON(res, 404, {
        status: "missing",
        artifact: payload.artifact
      });
    }

    res.writeHead(200, {
      "content-type": "application/gzip",
      "content-disposition": `attachment; filename="${path.basename(artifactPath)}"`
    });
    createReadStream(artifactPath).pipe(res);
    return;
  }

  writeJSON(res, 404, { message: "Not found" });
});

server.listen(port, () => {
  console.log(`DeployPanel license API listening on :${port}`);
});

function signPayload(payload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", signingSecret || "dev-secret")
    .update(encoded)
    .digest("base64url");

  return `${encoded}.${signature}`;
}

function verifyPayload(token) {
  if (!token || !token.includes(".")) {
    return null;
  }

  const [encoded, signature] = token.split(".");
  const expected = createHmac("sha256", signingSecret || "dev-secret")
    .update(encoded)
    .digest("base64url");

  if (signature !== expected) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function loadLicenseCatalog() {
  const source = process.env.DEPLOYPANEL_LICENSES_JSON || readLicenseFile();
  if (source) {
    const parsed = JSON.parse(source);
    const entries = Array.isArray(parsed)
      ? parsed.map((license) => [license.licenseKey, license])
      : Object.entries(parsed);

    return new Map(
      entries.map(([licenseKey, license]) => [
        licenseKey,
        {
          plan: license.plan || "agency",
          status: license.status || "active",
          maxServers: Number(license.maxServers || 1),
          maxClients: Number(license.maxClients || 25),
          whiteLabel: Boolean(license.whiteLabel),
          updatesUntil: license.updatesUntil || new Date().toISOString().slice(0, 10)
        }
      ])
    );
  }

  return new Map([
    [
      "DP-DEMO-AGENCY",
      {
        plan: "agency",
        status: "active",
        maxServers: 10,
        maxClients: 250,
        whiteLabel: true,
        updatesUntil: "2027-05-31"
      }
    ]
  ]);
}

function readLicenseFile() {
  const filePath = process.env.DEPLOYPANEL_LICENSES_FILE;
  if (!filePath) {
    return "";
  }

  return readFileSync(filePath, "utf8");
}

function readJSON(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function writeJSON(res, statusCode, value) {
  res.writeHead(statusCode, {
    "content-type": "application/json"
  });
  res.end(JSON.stringify(value, null, 2));
}
