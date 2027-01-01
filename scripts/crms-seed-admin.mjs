// Creates the CRMS Super Admin once, with a temporary password that must be changed at first
// sign-in. Nothing is stored in the code: the password is typed without being shown (or passed in
// CRMS_ADMIN_PASSWORD for automation) and only its scrypt hash is saved.
//   CRMS_MONGODB_URI="mongodb+srv://…" npm run crms:seed-admin -- admin@example.com
//   add --reset to give an existing Super Admin a new temporary password
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";
import { MongoClient } from "mongodb";

const uri = process.env.CRMS_MONGODB_URI?.trim();
if (!uri) { console.error("Set CRMS_MONGODB_URI first."); process.exit(1); }
const dbName = process.env.CRMS_DB_NAME?.trim() || "cafe360_crms";
if (dbName === (process.env.JOURNAL_DB_NAME?.trim() || "cafe360_journal")) { console.error("CRMS_DB_NAME must not be the SEO Studio database."); process.exit(1); }
const args = process.argv.slice(2);
const reset = args.includes("--reset");
const email = (args.find((a) => !a.startsWith("--")) ?? process.env.CRMS_ADMIN_EMAIL ?? "").trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { console.error("Give the admin email: npm run crms:seed-admin -- admin@example.com"); process.exit(1); }

const ask = (q) => new Promise((resolve) => {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  rl._writeToOutput = (s) => rl.output.write(s.includes(q) ? s : "");
  rl.question(q, (a) => { rl.close(); process.stdout.write("\n"); resolve(a); });
});
const password = process.env.CRMS_ADMIN_PASSWORD ?? (await ask("Temporary password (at least 8 characters): "));
if (password.length < 8) { console.error("At least 8 characters, please."); process.exit(1); }

const N = 32768, R = 8, P = 1;
const salt = randomBytes(16);
const key = await new Promise((res, rej) => scrypt(password.normalize("NFKC"), salt, 64, { N, r: R, p: P, maxmem: 128 * N * R * 2 + 1024 * 1024 }, (e, k) => (e ? rej(e) : res(k))));
const passwordHash = ["scrypt", N, R, P, salt.toString("base64url"), key.toString("base64url")].join(".");

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, appName: "cafe360-crms-seed" });
try {
  await client.connect();
  const users = client.db(dbName).collection("users");
  await users.createIndex({ email: 1 }, { unique: true });
  const now = new Date();
  if (reset) {
    const r = await users.updateOne({ email, role: "admin" }, { $set: { passwordHash, mustChangePassword: true, active: true, updatedAt: now }, $inc: { sessionVersion: 1 } });
    if (!r.matchedCount) { console.error(`No Super Admin with the email ${email}.`); process.exitCode = 1; }
    else console.log(`Temporary password set for ${email}. It must be changed at the next sign-in.`);
  } else if (await users.findOne({ role: "admin" })) {
    console.error("A Super Admin already exists. Use --reset with their email to set a new temporary password.");
    process.exitCode = 1;
  } else {
    await users.insertOne({ role: "admin", email, name: process.env.CRMS_ADMIN_NAME?.trim() || "Super Admin", joiningDate: now.toISOString().slice(0, 10), workDays: [], shiftStart: "09:00", shiftEnd: "18:00", passwordHash, mustChangePassword: true, active: true, sessionVersion: 1, createdAt: now, updatedAt: now });
    await client.db(dbName).collection("audit_logs").insertOne({ at: now, actor: "seed command", action: "admin-create", detail: email });
    console.log(`Super Admin ${email} created in ${dbName}. Sign in at /crms/admin/login and choose a new password.`);
  }
} finally {
  await client.close();
}
