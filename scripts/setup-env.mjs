import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const filename = ".env";
let contents = readFileSync(existsSync(filename) ? filename : ".env.example", "utf8");
if (!/^AUTH_SECRET="(?!replace-with)[^"\n]{32,}"/m.test(contents)) {
  contents = contents.replace(/^AUTH_SECRET=.*$/m, `AUTH_SECRET="${randomBytes(48).toString("base64url")}"`);
}
writeFileSync(filename, contents);
console.log(".env is ready. Existing database settings were preserved; no secret was printed.");
