import { expect, test, type Page } from "@playwright/test";

const ADMIN_USER = process.env.EVAL_ADMIN_USERNAME || "demo_admin";
const ADMIN_PASS = process.env.EVAL_ADMIN_PASSWORD || "";
const AUDITOR_USER = process.env.EVAL_AUDITOR_USERNAME || "demo_auditor";
const AUDITOR_PASS = process.env.EVAL_AUDITOR_PASSWORD || "";
const TECH_USER = process.env.EVAL_TECHNICIAN_USERNAME || "demo_technician";
const TECH_PASS = process.env.EVAL_TECHNICIAN_PASSWORD || "";

async function login(page: Page, username: string, password: string) {
  if (!password) {
    throw new Error(
      `Missing password env var for ${username}. Set EVAL_*_PASSWORD before running Playwright.`
    );
  }
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: /Warehouse Floor Map/i })).toBeVisible();
}

test.describe("Warehouse Management System E2E", () => {
  test("Technician can load and unload a pallet and view shuttle status", async ({
    page,
  }) => {
    await login(page, TECH_USER, TECH_PASS);

    // Transfer point A1 is clearly marked
    await expect(page.getByTestId("cell-A1")).toContainText("TRANSFER");

    // Pick free cell A2 and load a pallet
    const cellA2 = page.getByTestId("cell-A2");
    await expect(cellA2).toContainText("FREE");
    await cellA2.click();

    const uniquePallet = `PLT-E2E-${Date.now()}`;
    await page.getByLabel("Pallet Number").fill(uniquePallet);
    await page.getByLabel("Barcode").fill("890999888");
    await page.getByLabel("Item / Product Name").fill("Playwright Test Bearings");
    await page.getByLabel("Quantity").fill("15");
    await page.getByRole("button", { name: "Submit Load" }).click();

    await expect(cellA2).toContainText("OCCUPIED");
    await expect(cellA2).toContainText(uniquePallet);

    // Inspect and unload A2
    await cellA2.click();
    await expect(page.getByRole("dialog")).toContainText("Playwright Test Bearings");
    await page.getByRole("button", { name: "Unload" }).click();
    await expect(cellA2).toContainText("FREE");

    // Check Shuttle Status page
    await page.getByRole("link", { name: "Shuttle Status" }).click();
    await expect(page.getByText("SHUTTLE-01")).toBeVisible();
  });

  test("Auditor has read-only access and can view 7-day dashboard", async ({
    page,
  }) => {
    await login(page, AUDITOR_USER, AUDITOR_PASS);

    // Load button must not be visible for Auditor
    await expect(page.getByRole("button", { name: "Load Pallet" })).toHaveCount(0);

    // Navigate to Auditor Dashboard
    await page.getByRole("link", { name: "Auditor Dashboard" }).click();
    await expect(
      page.getByRole("heading", { name: "Auditor Dashboard" })
    ).toBeVisible();
    await expect(
      page.getByRole("img", { name: "7-day occupancy chart" })
    ).toBeVisible();
  });

  test("Admin can create and remove a user account", async ({ page }) => {
    await login(page, ADMIN_USER, ADMIN_PASS);

    await page.getByRole("link", { name: "Users" }).click();
    await expect(
      page.getByRole("heading", { name: "User Administration" })
    ).toBeVisible();

    const tempUser = `pw_user_${Date.now()}`;
    await page.getByLabel("Username").fill(tempUser);
    await page.getByLabel("Password (min 8 chars)").fill("TempPass12345!");
    await page.getByRole("button", { name: "Create User" }).click();

    const row = page.locator("tr", { hasText: tempUser });
    await expect(row).toBeVisible();

    await row.getByRole("button", { name: "Remove" }).click();
    await expect(row).toHaveCount(0);
  });

  test("Mobile viewport renders 5x5 warehouse grid without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await login(page, TECH_USER, TECH_PASS);
    await expect(page.getByTestId("cell-A1")).toBeVisible();
    await expect(page.getByTestId("cell-E5")).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);
  });

  test("Backend API enforces RBAC and rejects Auditor load attempts", async ({
    page,
    request,
  }) => {
    const apiBase =
      process.env.API_BASE_URL ||
      process.env.VITE_API_BASE_URL ||
      "http://127.0.0.1:8000";

    const loginRes = await request.post(`${apiBase}/api/auth/login/`, {
      data: { username: AUDITOR_USER, password: AUDITOR_PASS },
    });
    expect(loginRes.ok()).toBeTruthy();
    const { access } = await loginRes.json();

    const loadRes = await request.post(`${apiBase}/api/warehouse/load/`, {
      headers: { Authorization: `Bearer ${access}` },
      data: {
        pallet_number: "PLT-RBAC-BLOCK",
        barcode: "000111",
        item_name: "Blocked Item",
        quantity: 1,
        destination: "A3",
      },
    });
    expect(loadRes.status()).toBe(403);
    // Keep page reference valid for Playwright fixture
    expect(page).toBeDefined();
  });
});
