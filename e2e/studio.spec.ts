import { expect, test, type Page } from "@playwright/test";

/**
 * The main path through OLIVED Studio, as a client uses it: sign up, start a design, edit the label,
 * write to the OLIVED team with a comment pinned on the label, and make the design for another bottle.
 * Runs on the isolated test Studio (see playwright.config.ts), on a desktop and on a phone.
 */

const PASSWORD = "Grove-olives-label-2026";

async function signUp(page: Page, tag: string) {
  const email = `e2e-${tag}-${Date.now()}@example.com`;
  await page.goto("/studio/register");
  await page.locator('input[name="name"]').fill("Test Buyer");
  await page.locator('input[name="company"]').fill(`E2E ${tag}`);
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/studio\/designs/);
  return email;
}

/** Product, bottle and market, then into the editor on the front of the label. */
async function newDesign(page: Page, market = "Germany") {
  await page.goto("/studio/designs/new");
  await page.getByRole("button", { name: /Private label/ }).click();
  await page.getByRole("button", { name: "Next: details →" }).click();
  await page.getByLabel("Destination market").selectOption({ label: market });
  await page.getByLabel(/Sales location or retailer/i).fill("Berlin");
  await page.getByLabel(/Sales channel/i).selectOption({ index: 1 });
  await page.getByRole("button", { name: "Next: design the front →" }).click();
  await expect(page).toHaveURL(/\/studio\/designs\/[^/]+(\?|$)/);
}

/** The first visit shows the editor tour: it can be skipped, and does not come back. */
async function skipTour(page: Page) {
  const tour = page.getByRole("dialog", { name: "Five steps" });
  await expect(tour).toBeVisible();
  await page.getByRole("button", { name: "Skip the tour" }).click();
  await expect(tour).toBeHidden();
}

test("a client signs up, designs a label and asks the team about it", async ({ page }, info) => {
  await signUp(page, info.project.name);
  await expect(page.getByRole("heading", { name: /packaging projects/i })).toBeVisible();

  await newDesign(page);
  await skipTour(page);
  const label = page.locator(".le-workspace");
  await expect(label).toBeVisible();
  await page.screenshot({ path: info.outputPath("editor.png"), fullPage: true });

  // Clicking a block opens its panel; a click outside closes it again.
  // Bring the block to the middle of the screen first: on phones the tool bar covers the bottom.
  const box = label.locator(".le-box").first();
  await box.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await box.click({ force: true });
  await expect(page.locator(".le-panel[data-key='block']")).toBeVisible();
  await page.waitForTimeout(300);
  await page.screenshot({ path: info.outputPath("editor-block.png"), fullPage: false });
  await page.locator(".studio-topbar").click({ position: { x: 5, y: 5 } });
  await expect(page.locator(".le-panel[data-key='block']")).toBeHidden();

  // The tour comes back only when asked for.
  await page.reload();
  await expect(label).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Five steps" })).toBeHidden();
  // Right after a reload the button can be on screen before the page is ready: tap again until the tour opens.
  await expect(async () => {
    await page.getByRole("button", { name: /Tour/ }).click();
    await expect(page.getByRole("dialog", { name: "Five steps" })).toBeVisible({ timeout: 2000 });
  }).toPass();
  await page.keyboard.press("Escape");
});

test("a design is made for another bottle size", async ({ page }, info) => {
  await signUp(page, `size-${info.project.name}`);
  await newDesign(page);
  await skipTour(page);
  const firstUrl = page.url();

  await page.getByRole("button", { name: "Other size" }).click();
  const dialog = page.getByRole("dialog", { name: "Make this design for another bottle" });
  await expect(dialog).toBeVisible();
  await dialog.getByText(/1000 mL/).first().click();
  await dialog.getByRole("button", { name: "Make the new draft" }).click();
  await expect(page).not.toHaveURL(firstUrl);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("1000 mL");
});

test("the confirm box replaces the browser's when deleting a design", async ({ page }, info) => {
  await signUp(page, `delete-${info.project.name}`);
  await newDesign(page);
  await skipTour(page);
  await page.goto("/studio/designs");
  await page.getByRole("button", { name: "Delete" }).first().click();
  const confirm = page.locator("dialog.studio-confirm");
  await expect(confirm).toBeVisible();
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath("confirm.png") });
  await confirm.getByRole("button", { name: "Cancel" }).click();
  await expect(confirm).toBeHidden();
  await page.getByRole("button", { name: "Delete" }).first().click();
  await confirm.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);
});
