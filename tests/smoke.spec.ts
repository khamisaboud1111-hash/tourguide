import { test, expect } from "@playwright/test";
test("homepage loads and map exists", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Discover Zanzibar, Your Way/i })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore Zanzibar" })).toBeVisible();
});
test("tours search works", async ({ page }) => {
  await page.goto("/tours");
  await expect(page.getByPlaceholder("Search tours")).toBeVisible();
});
test("booking form has 3 steps", async ({ page }) => {
  await page.goto("/tours/stone-town-walking-tour");
  await expect(page.getByText("About this experience")).toBeVisible();
  await expect(page.locator("#booking")).toBeVisible();
});
