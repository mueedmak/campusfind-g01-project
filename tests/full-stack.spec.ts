import { test, expect, type Page, type BrowserContext } from "@playwright/test";

async function login(
  page: Page,
  email = "user@test.com",
  password = "User@123",
) {
  await page.goto("/login");
  await page.getByLabel("Email address", { exact: true }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}
async function categoryId(context: BrowserContext) {
  return (await (await context.request.get("/api/categories")).json())
    .categories[0].id as string;
}
function payload(categoryId: string, title = "Browser test report") {
  return {
    title,
    description:
      "A clearly identifiable notebook with a star on the inside cover.",
    location: "Main Library",
    status: "FOUND",
    categoryId,
    date: "2026-12-01",
    image: "/items/book.svg",
    tagIds: [],
  };
}

test("public listing, pagination, unknown IDs, and proxy redirects", async ({
  page,
  request,
}) => {
  const list = await request.get("/api/items");
  expect(list.status()).toBe(200);
  const body = await list.json();
  expect(body.total).toBeGreaterThanOrEqual(24);
  expect(body.items.length).toBeLessThanOrEqual(12);
  expect(JSON.stringify(body)).not.toContain("passwordHash");
  expect(
    (await request.get("/api/items/650000000000000000000001")).status(),
  ).toBe(200);
  expect(
    (await request.get("/api/items/ffffffffffffffffffffffff")).status(),
  ).toBe(404);
  expect((await request.get("/api/items/not-an-id")).status()).toBe(400);
  await page.goto("/dashboard/claims");
  await expect(page).toHaveURL(/\/login\?callbackUrl=/);
  expect(new URL(page.url()).searchParams.get("callbackUrl")).toBe(
    "/dashboard/claims",
  );
  await page.goto("/items/not-an-id");
  await expect(
    page.getByRole("heading", { name: "This page wandered off." }),
  ).toBeVisible();
});

test("protected APIs reject anonymous and cross-origin mutations", async ({
  request,
}) => {
  expect((await request.get("/api/me")).status()).toBe(401);
  expect((await request.get("/api/admin/users")).status()).toBe(401);
  expect((await request.post("/api/items", { data: {} })).status()).toBe(401);
  expect((await request.post("/api/claims", { data: {} })).status()).toBe(401);
  const response = await request.post("/api/register", {
    headers: { Origin: "https://untrusted.example" },
    data: {},
  });
  expect(response.status()).toBe(403);
  expect(Object.keys(await response.json())).toEqual(["error"]);
});

test("registration, duplicate email, wrong password, login callback, logout", async ({
  page,
  request,
}) => {
  const email = `student-${Date.now()}@example.com`;
  await page.goto("/register");
  await page.getByLabel("Your name").fill("Browser Student");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("Student@123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/login\?registered=1/);
  const duplicate = await request.post("/api/register", {
    data: { name: "Duplicate", email, password: "Student@123" },
  });
  expect(duplicate.status()).toBe(400);
  expect((await duplicate.json()).error).toContain("already registered");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("Wrong@123");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.locator(".form-card [role=alert]")).toContainText(
    "Incorrect email or password",
  );
  await page.goto("/login?callbackUrl=%2Fsaved");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("Student@123");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/saved$/);
  await page.goto("/login");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/");
  expect((await page.request.get("/api/me")).status()).toBe(401);
});

test("report Server Actions create, persist, edit, upload, and delete", async ({
  page,
  context,
}) => {
  await login(page);
  await page.goto("/report");
  await page.getByLabel("Item name").fill("Persistent browser notebook");
  await page.getByLabel("Report type").selectOption("FOUND");
  await page
    .getByLabel("Category", { exact: true })
    .selectOption(await categoryId(context));
  await page.getByLabel("Last seen / found location").fill("Main Library");
  await page.getByLabel("Date lost / found").fill("2026-12-01");
  await page.getByLabel("Description", { exact: true }).fill("  hello  ");
  await expect(page.locator("#description-count")).toHaveText(
    "5 characters — minimum 20",
  );
  await page
    .getByLabel("Description", { exact: true })
    .fill("A notebook with a green star and a campus sticker inside.");
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jCfoAAAAASUVORK5CYII=",
    "base64",
  );
  await page.getByLabel("Item image (optional)").setInputFiles({
    name: "notebook.png",
    mimeType: "image/png",
    buffer: png,
  });
  await expect(page.getByText("Image uploaded and attached.")).toBeVisible();
  await page.getByRole("button", { name: "Publish report" }).click();
  await expect(page).toHaveURL(/\/items\/[0-9a-f]{24}\?created=1/);
  const id = new URL(page.url()).pathname.split("/").pop()!;
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Persistent browser notebook" }),
  ).toBeVisible();
  const record = await (await page.request.get(`/api/items/${id}`)).json();
  expect(record.item.image).toMatch(/^\/api\/images\//);
  expect(
    (await page.request.get(record.item.image)).headers()["content-type"],
  ).toBe("image/png");
  await page.getByRole("link", { name: "Edit report", exact: true }).click();
  await page.getByLabel("Item name").fill("Edited persistent notebook");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page.getByRole("heading", { name: "Edited persistent notebook" }),
  ).toBeVisible();
  await page.goto("/dashboard");
  const row = page
    .getByRole("row")
    .filter({ hasText: "Edited persistent notebook" });
  page.once("dialog", (dialog) => dialog.accept());
  await row.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page).toHaveURL(/deleted=1/);
  expect((await page.request.get(`/api/items/${id}`)).status()).toBe(404);
});

test("API CRUD validates data and enforces ownership even with changed IDs", async ({
  browser,
}) => {
  const first = await browser.newContext();
  const second = await browser.newContext();
  const p1 = await first.newPage();
  const p2 = await second.newPage();
  await login(p1);
  await login(p2, "other@test.com", "Other@123");
  const data = payload(await categoryId(first), "Ownership API notebook");
  const create = await first.request.post("/api/items", { data });
  expect(create.status()).toBe(201);
  const id = (await create.json()).item.id;
  expect(
    (
      await first.request.patch(`/api/items/${id}`, {
        data: { ...data, title: "x" },
      })
    ).status(),
  ).toBe(400);
  expect(
    (
      await first.request.patch(`/api/items/${id}`, {
        data: { ...data, date: "2099-01-01" },
      })
    ).status(),
  ).toBe(400);
  expect(
    (await second.request.patch(`/api/items/${id}`, { data })).status(),
  ).toBe(403);
  expect((await second.request.delete(`/api/items/${id}`)).status()).toBe(403);
  await p2.goto(`/dashboard/reports/${id}`);
  await expect(p2).toHaveURL(/\/forbidden$/);
  await p2.goto(`/dashboard/reports/${id}/edit`);
  await expect(p2).toHaveURL(/\/forbidden$/);
  expect((await second.request.get("/api/admin/users")).status()).toBe(403);
  await p2.goto("/admin");
  await expect(p2).toHaveURL(/\/forbidden$/);
  expect(
    (
      await first.request.put(`/api/items/${id}`, {
        data: { ...data, title: "Updated via PUT" },
      })
    ).status(),
  ).toBe(200);
  expect((await first.request.delete(`/api/items/${id}`)).status()).toBe(200);
  await first.close();
  await second.close();
});

test("saved items persist after refresh and filters can be cleared", async ({
  page,
}) => {
  await login(page);
  const id = "650000000000000000000002";
  await page.request.delete(`/api/saved/${id}`);
  await page.goto(`/items/${id}`);
  await page
    .getByRole("button", { name: /^Save Silver wireless headphones$/ })
    .click();
  await page.goto("/saved");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Silver wireless headphones" }),
  ).toBeVisible();
  await page.getByLabel("Search items").fill("zzznomatch");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(
    page.getByRole("heading", { name: "No saved items match" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(
    page.getByRole("heading", { name: "Silver wireless headphones" }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Unsave Silver wireless headphones",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "Silver wireless headphones" }),
  ).toHaveCount(0);
});

test("claims are private and staff can approve a verified handover", async ({
  browser,
}) => {
  const owner = await browser.newContext();
  const claimant = await browser.newContext();
  const staff = await browser.newContext();
  await login(await owner.newPage(), "other@test.com", "Other@123");
  const claimPage = await claimant.newPage();
  await login(claimPage);
  const staffPage = await staff.newPage();
  await login(staffPage, "staff@test.com", "Staff@123");
  const response = await owner.request.post("/api/items", {
    data: payload(await categoryId(owner), "Staff review test item"),
  });
  const itemId = (await response.json()).item.id;
  const claim = await claimant.request.post("/api/claims", {
    data: {
      itemId,
      message: "The inside has my initials and a small green star sticker.",
    },
  });
  expect(claim.status()).toBe(201);
  const claimId = (await claim.json()).claim.id;
  expect((await owner.request.get(`/api/claims/${claimId}`)).status()).toBe(
    403,
  );
  expect(
    (
      await claimant.request.patch(`/api/claims/${claimId}`, {
        data: { status: "APPROVED", reviewNote: "Verified." },
      })
    ).status(),
  ).toBe(403);
  await staffPage.goto("/staff");
  const panel = staffPage.locator("article").filter({
    has: staffPage.getByRole("heading", { name: "Staff review test item" }),
  });
  await panel
    .getByLabel("Review note")
    .fill("Verified identifying details at the campus help desk.");
  await panel.getByRole("button", { name: "Save review" }).click();
  await expect(panel.getByText("APPROVED", { exact: false })).toBeVisible();
  const result = await (
    await claimant.request.get(`/api/claims/${claimId}`)
  ).json();
  expect(result.claim.status).toBe("APPROVED");
  expect(
    (await (await owner.request.get(`/api/items/${itemId}`)).json()).item
      .status,
  ).toBe("RETURNED");
  await claimant.request
    .post("/api/claims", {
      data: {
        itemId,
        message: "This should not be accepted after an item was returned.",
      },
    })
    .then((r) => expect(r.status()).toBe(400));
  await owner.request.delete(`/api/items/${itemId}`);
  await owner.close();
  await claimant.close();
  await staff.close();
});

test("admin pages, safe user API, image validation, and contact persistence", async ({
  page,
}) => {
  await login(page, "admin@test.com", "Admin@123");
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "A campus-wide view." }),
  ).toBeVisible();
  const response = await page.request.get("/api/admin/users");
  expect(response.status()).toBe(200);
  const users = await response.json();
  expect(JSON.stringify(users)).not.toContain("passwordHash");
  const me = (await (await page.request.get("/api/me")).json()).user;
  expect(
    (
      await page.request.patch(`/api/admin/users/${me.id}`, {
        data: { role: "USER" },
      })
    ).status(),
  ).toBe(400);
  const upload = await page.request.post("/api/upload", {
    multipart: {
      file: {
        name: "fake.png",
        mimeType: "image/png",
        buffer: Buffer.from("not a real png"),
      },
    },
  });
  expect(upload.status()).toBe(400);
  const contact = await page.request.post("/api/contact", {
    data: {
      name: "Browser Contact",
      email: "contact@example.com",
      message: "Please check the lost and found desk opening times.",
    },
  });
  expect(contact.status()).toBe(201);
  await page.goto("/admin/messages");
  await expect(
    page
      .getByText("Please check the lost and found desk opening times.")
      .first(),
  ).toBeVisible();
});

test("public and protected screens fit 375, 768, and 1280 pixels", async ({
  page,
}) => {
  await login(page, "admin@test.com", "Admin@123");
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/items",
      "/items/650000000000000000000001",
      "/report",
      "/dashboard",
      "/admin",
      "/staff",
    ]) {
      await page.goto(route);
      await expect(page.locator("h1")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        `${route} at ${width}`,
      ).toBe(false);
      if (route === "/")
        await page.screenshot({
          path: `artifacts/project-home-${width}.png`,
          fullPage: true,
        });
    }
  }
});
