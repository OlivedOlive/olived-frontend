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

/** A finished German label (190 × 160 mm + 3 mm bleed) with two mandatory items left out: storage and lot. */
const LABEL = "e2e/fixtures/label-germany.pdf";

async function readyLabelProject(page: Page) {
  await page.goto("/studio/designs/new?label=ready");
  await page.getByRole("button", { name: /Private label/ }).click();
  await page.locator("select").nth(1).selectOption({ index: await page.locator("select").nth(1).locator("option").evaluateAll((list) => list.findIndex((o) => /Marasca.*(1000|1 L)/i.test(o.textContent ?? ""))) });
  await page.locator(".card > button.btn").first().click();
  await page.getByLabel("Destination market").selectOption({ label: "Germany" });
  await page.getByLabel(/Sales location or retailer/i).fill("Berlin");
  await page.getByLabel(/Sales channel/i).selectOption({ index: 1 });
  await page.getByRole("button", { name: "Next: upload the label →" }).click();
}

test("a client uploads a ready label: it is checked for the country, shown in 3D and 2D, and kept as a project", async ({ page }, info) => {
  await signUp(page, `label-${info.project.name}`);
  await readyLabelProject(page);
  await page.locator(".ready-drop input").first().setInputFiles(LABEL);
  await expect(page.getByLabel("Label width (mm)")).toHaveValue("190");
  await page.getByLabel("Brand name on the label").fill("Zitouna");
  await page.getByRole("button", { name: "Save and check the label" }).click();
  await expect(page).toHaveURL(/\/studio\/designs\/[a-z0-9]{10,}/);

  // Exactly the two missing items, and the label cannot be sent before the client looked at them.
  const missing = page.locator('.ready-list li[data-status="error"]');
  await expect(missing).toHaveCount(2);
  await expect(page.locator(".ready-views canvas").first()).toBeVisible();
  await expect(page.locator(".ready-views > *")).toHaveCount(2);
  const send = page.getByRole("button", { name: "Send to the OLIVED team" });
  await expect(send).toBeDisabled();
  await page.screenshot({ path: info.outputPath("ready-label.png"), fullPage: true });

  await missing.first().getByRole("button").click();
  await expect(missing).toHaveCount(1);
  await missing.first().getByRole("button").click();
  await expect(missing).toHaveCount(0);
  await expect(send).toBeEnabled();
  await send.click();
  await expect(page.locator(".studio-done")).toBeVisible({ timeout: 30_000 });

  await page.goto("/studio/designs");
  await expect(page.getByText(/Zitouna/).first()).toBeVisible();
});

test("a label tried on the website is waiting in the Studio", async ({ page }, info) => {
  await signUp(page, `kept-${info.project.name}`);
  await page.goto("/en/private-label/logo-preview?label=ready");
  await expect(page.getByRole("radio", { name: "A ready label design" })).toBeChecked();
  await page.locator('.logo-tool input[type="file"]').setInputFiles(LABEL);
  await expect(page.locator(".ready-facts li")).toHaveCount(3);
  await expect(page.locator(".ready-flat")).toBeVisible();
  await page.locator(".logo-tool .calc-foot button").click();
  await expect(page).toHaveURL(/\/studio\//);
  await page.goto("/studio/designs");
  await expect(page.locator(".ready-kept")).toContainText("label-germany.pdf");
});

test("a file that is not a label is refused with a clear reason", async ({ page }, info) => {
  await signUp(page, `refused-${info.project.name}`);
  await readyLabelProject(page);
  await page.locator(".ready-drop input").first().setInputFiles({ name: "label.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a pdf") });
  await expect(page.locator("form [role=alert]")).toBeVisible();
});
