import { MongoMemoryReplSet } from "mongodb-memory-server";
import { mkdirSync, existsSync, readFileSync } from "node:fs";
import path from "node:path";

// A separate, persistent single-node replica set for local development only.
// It never connects to or resets an existing MongoDB service.
const root = process.cwd();
const directory = path.join(root, ".local", "mongo");
mkdirSync(directory, { recursive: true });
process.env.MONGOMS_DOWNLOAD_DIR = path.join(root, ".local", "mongo-binaries");
const marker = path.join(directory, "WiredTiger");
async function main() {
  const server = await MongoMemoryReplSet.create({
    binary: {
      version: "8.0.16",
      downloadDir: process.env.MONGOMS_DOWNLOAD_DIR,
    },
    replSet: { name: "campusfind-rs", count: 1, storageEngine: "wiredTiger" },
    instanceOpts: [
      {
        port: 27018,
        dbPath: directory,
        launchTimeout: 60000,
        args: ["--wiredTigerCacheSizeGB", "0.25"],
      },
    ],
  });
  console.log(
    "CampusFind local MongoDB is ready on 127.0.0.1:27018 (replica set campusfind-rs).",
  );
  console.log(
    existsSync(marker)
      ? "Persistent local database files are in .local/mongo."
      : "Local database ready.",
  );
  const keepAlive = setInterval(() => {}, 60000);
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.on(signal, async () => {
      clearInterval(keepAlive);
      await server.stop({ doCleanup: false, force: false });
      process.exit(0);
    });
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
