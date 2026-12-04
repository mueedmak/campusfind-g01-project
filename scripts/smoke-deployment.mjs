import { request } from "@playwright/test";
const baseURL =
  process.env.BASE_URL || "https://campusfind-g01-project.vercel.app";
const context = await request.newContext({ baseURL, timeout: 90000 });
try {
  const list = await context.get("/api/items");
  const body = await list.json();
  console.log(
    JSON.stringify({
      check: "public reports",
      status: list.status(),
      records: body.total,
      error: body.error,
    }),
  );
  const anonymous = await context.get("/api/me");
  console.log(
    JSON.stringify({ check: "anonymous API", status: anonymous.status() }),
  );
  const csrf = await (await context.get("/api/auth/csrf")).json();
  await context.post("/api/auth/callback/credentials", {
    form: {
      csrfToken: csrf.csrfToken,
      email: "user@test.com",
      password: "User@123",
      callbackUrl: baseURL + "/dashboard",
    },
    headers: { "X-Auth-Return-Redirect": "1" },
  });
  const me = await context.get("/api/me");
  const user = await me.json();
  console.log(
    JSON.stringify({
      check: "credentials login",
      status: me.status(),
      role: user.user?.role,
      error: user.error,
    }),
  );
  const denied = await context.get("/api/admin/users");
  console.log(
    JSON.stringify({ check: "user denied admin API", status: denied.status() }),
  );
  const csrfOut = await (await context.get("/api/auth/csrf")).json();
  await context.post("/api/auth/signout", {
    form: { csrfToken: csrfOut.csrfToken, callbackUrl: baseURL },
    headers: { "X-Auth-Return-Redirect": "1" },
  });
  const after = await context.get("/api/me");
  console.log(JSON.stringify({ check: "logout", status: after.status() }));
} finally {
  await context.dispose();
}
