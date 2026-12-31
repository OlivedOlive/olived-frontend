import { readFile } from "node:fs/promises";
import { expect, logoFile, pickDate, test, type Page } from "./test";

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

/**
 * After a window led to another design, that page answers to real clicks. The page before stays in memory,
 * hidden: a window left open on it would block everything here.
 */
async function answersToClicks(page: Page) {
  await expect(page.locator("dialog:modal")).toHaveCount(0);
  await page.getByRole("button", { name: "Share" }).filter({ visible: true }).click();
  await expect(page.locator("dialog:modal")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog:modal")).toHaveCount(0);
  await page.getByRole("link", { name: "Carton", exact: true }).filter({ visible: true }).click({ trial: true });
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
  await answersToClicks(page);
});

test("one design becomes drafts for other countries, each with its own wording", async ({ page }, info) => {
  await signUp(page, `markets-${info.project.name}`);
  await newDesign(page);
  await skipTour(page);
  // The client's own arrangement of the label, with a line of their own words.
  const saved = await page.evaluate(async () => {
    const path = `/api/studio/designs/${location.pathname.split("/").pop()}`;
    const { design } = await (await fetch(path)).json();
    const { content } = design.versions[0];
    const elements = [
      { id: "a", type: "field", field: "productName", x: 50, y: 30, w: 28, h: 14 },
      { id: "b", type: "text", text: "Unser Lieblingsöl", x: 50, y: 60, w: 28, h: 6 },
    ];
    const res = await fetch(`${path}/versions`, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: { ...content, artwork: { font: "sans", panels: {}, ...content.artwork, layout: { unit: { elements } } } } }) });
    return res.status;
  });
  expect(saved).toBe(201);
  await page.getByRole("button", { name: "Other countries" }).click();
  const dialog = page.locator("dialog.wk-dialog");
  const make = dialog.getByRole("button", { name: /^Make/ });
  await expect(make).toBeDisabled();
  await dialog.getByRole("searchbox").fill("japan");
  await dialog.locator("label", { hasText: "Japan" }).click();
  await dialog.getByRole("searchbox").fill("");
  await dialog.locator("label", { hasText: "France" }).click();
  await dialog.getByRole("button", { name: "Make 2 drafts" }).click();
  await expect(dialog.locator(".wk-made li")).toHaveCount(2, { timeout: 30_000 });
  await expect(dialog.locator(".wk-made li").first()).toContainText("1 free text on the label needs a translation.");
  await dialog.locator(".wk-made li", { hasText: "France" }).getByRole("link", { name: "Open" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("France");
  await answersToClicks(page);
  // The new draft has the French wording, all of it placed on the client's own layout.
  const content = await page.evaluate(async () => {
    const res = await fetch(`/api/studio/designs/${location.pathname.split("/").pop()}`);
    return ((await res.json()) as { design: { versions: { content: { fields: Record<string, string>; artwork?: { layout?: { unit?: { elements: { field?: string; text?: string }[] } } } } }[] } }).design.versions[0]!.content;
  });
  expect(content.fields.productName).toMatch(/huile d.olive vierge extra/i);
  expect(JSON.stringify(content.fields)).not.toMatch(/Natives Olivenöl/i);
  const elements = content.artwork!.layout!.unit!.elements;
  expect(elements.map((e) => e.field)).toEqual(expect.arrayContaining(["productName", "ingredients", "storage", "importer", "netQuantity"]));
  expect(elements.map((e) => e.text)).toContain("Unser Lieblingsöl");
});

test("the shipping carton is designed in 3D, saved, and downloaded for the carton maker", async ({ page }, info) => {
  await signUp(page, `carton-${info.project.name}`);
  await newDesign(page);
  await skipTour(page);
  await page.getByRole("link", { name: "Carton", exact: true }).first().click();
  await expect(page).toHaveURL(/\/carton$/);
  await expect(page.locator(".wk-carton-stage canvas")).toBeVisible({ timeout: 30_000 });
  const code = page.getByLabel("Carton barcode (14 digits)");
  await code.fill("16191234567895");
  await expect(page.locator("main")).toContainText("The last digit should be 4");
  await code.fill("16191234567894");
  await expect(page.locator("main")).toContainText("The number is correct");
  await expect(page.locator(".wk-carton-saved")).toHaveText("Saved ✓");
  await page.reload();
  await expect(code).toHaveValue("16191234567894");
  // Changed and left at once: that is saved too.
  const id = page.url().split("/designs/")[1]!.split("/")[0]!;
  await code.fill("26191234567891");
  await page.goto("/studio/help");
  await expect.poll(async () => JSON.stringify(await (await page.request.get(`/api/studio/designs/${id}`)).json())).toContain("26191234567891");
  await page.goto(`/studio/designs/${id}/carton`);
  await expect(code).toHaveValue("26191234567891");
  const [pdf] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "PDF for the carton maker" }).click()]);
  expect(pdf.suggestedFilename()).toMatch(/\.pdf$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
});

test("photos for a shop: the picture has the chosen size, and downloads", async ({ page }, info) => {
  await signUp(page, `photos-${info.project.name}`);
  await newDesign(page);
  await skipTour(page);
  await page.getByRole("link", { name: "Photos", exact: true }).first().click();
  await expect(page).toHaveURL(/\/photos$/);
  const ready = page.locator('.wk-photo-stage[aria-busy="false"]');
  await expect(ready).toBeVisible({ timeout: 40_000 });
  await page.getByRole("button", { name: "Kitchen" }).click();
  await page.locator(".wk-shapes button", { hasText: "Story" }).click();
  await page.waitForTimeout(300);
  await expect(ready).toBeVisible({ timeout: 40_000 });
  const [jpg] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download JPG" }).click()]);
  const bytes = await readFile(await jpg.path());
  // Read the size from the JPEG itself: 1080 × 1920 is what a story needs.
  let at = 2;
  while (bytes[at] === 0xff && ![0xc0, 0xc1, 0xc2].includes(bytes[at + 1]!)) at += 2 + bytes.readUInt16BE(at + 2);
  expect([bytes.readUInt16BE(at + 7), bytes.readUInt16BE(at + 5)]).toEqual([1080, 1920]);
});

test("on your table: a computer shows a code, and the link behind it makes the bottle for an iPhone", async ({ page, browser }, info) => {
  test.skip(info.project.name !== "desktop", "The code is for a computer; a phone opens the camera itself.");
  await signUp(page, `table-${info.project.name}`);
  await newDesign(page);
  await skipTour(page);
  await page.getByRole("button", { name: "On your table" }).click();
  const [made] = await Promise.all([
    page.waitForResponse((res) => /\/share/.test(res.url()) && res.request().method() === "POST"),
    page.getByRole("button", { name: "Make the code" }).click(),
  ]);
  await expect(page.locator(".wk-qr svg")).toBeVisible();
  const token = /[\w-]{32,}/.exec(JSON.stringify(((await made.json()) as { share?: { token?: string } }).share?.token ?? ""))?.[0];
  expect(token).toBeTruthy();

  // A browser that says it can show 3D files in the camera, as Safari on an iPhone does.
  const guest = await (await browser.newContext()).newPage();
  await guest.addInitScript(() => {
    const ask = DOMTokenList.prototype.supports;
    DOMTokenList.prototype.supports = function (name: string) { return name === "ar" || ask.call(this, name); };
  });
  await guest.goto(`/studio/share/${token}`);
  await guest.getByRole("button", { name: "See it on my table" }).click();
  const link = guest.locator('a[rel="ar"]');
  await expect(link).toBeVisible({ timeout: 40_000 });
  await expect(guest.locator(".wk-table")).toContainText(/\d cm high/);
  const file = await guest.evaluate(async (href) => { const bytes = new Uint8Array(await (await fetch(href)).arrayBuffer()); return { start: String.fromCharCode(...bytes.slice(0, 2)), size: bytes.length }; }, (await link.getAttribute("href"))!);
  expect(file.start).toBe("PK");
  // Light enough for a phone.
  expect(file.size).toBeGreaterThan(50_000);
  expect(file.size).toBeLessThan(15_000_000);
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

test("from the list: a design is made for another country, then the two are compared in 3D", async ({ page }, info) => {
  await signUp(page, `compare-${info.project.name}`);
  await newDesign(page);
  await skipTour(page);
  await page.goto("/studio/designs");
  // One design alone has nothing to be compared with.
  await expect(page.getByRole("link", { name: "Compare in 3D" })).toHaveCount(0);
  await page.goto("/studio/designs/compare");
  await expect(page).toHaveURL(/\/studio\/designs$/);
  const dialog = page.locator("dialog.wk-dialog");
  // The page came by a redirect: it can be on screen before its buttons answer.
  await expect(async () => {
    if (!(await dialog.isVisible())) await page.getByRole("button", { name: "Other countries" }).filter({ visible: true }).click();
    await expect(dialog).toBeVisible({ timeout: 2000 });
  }).toPass();
  await dialog.locator("label", { hasText: "France" }).click();
  await dialog.getByRole("button", { name: /^Make/ }).click();
  await expect(dialog.locator(".wk-made li")).toHaveCount(1, { timeout: 30_000 });
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog:modal")).toHaveCount(0);
  await page.getByRole("link", { name: "Compare in 3D" }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/designs\/compare/);
  const sides = page.locator(".studio-compare > section");
  await expect(sides).toHaveCount(2);
  await expect(page.locator(".studio-compare canvas")).toHaveCount(2, { timeout: 30_000 });
  const chosen = await sides.locator("select").evaluateAll((all) => all.map((s) => (s as HTMLSelectElement).value));
  expect(new Set(chosen).size).toBe(2);
  await page.waitForTimeout(600);
  await page.screenshot({ path: info.outputPath("front.png"), fullPage: true });
  const back = page.getByRole("button", { name: "Back", exact: true });
  await back.click();
  await expect(back).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(600);
  await page.screenshot({ path: info.outputPath("compare.png"), fullPage: true });
  await sides.nth(1).getByRole("link", { name: "Open" }).click();
  await expect(page).toHaveURL(new RegExp(chosen[1]!));
});

test("alerts: turned on from the bell, shown by the device itself, opened by a click, and turned off", async ({ page, context, browserName }, info) => {
  test.skip(browserName !== "chromium", "Safari shows these alerts only to an installed app.");
  await context.grantPermissions(["notifications"]);
  // A private test window gets no real address from the browser's service: this one stands for it.
  await context.addInitScript(() => {
    const address = {
      endpoint: "https://fcm.googleapis.com/fcm/send/e2e-" + Math.random().toString(36).slice(2),
      toJSON() { return { endpoint: this.endpoint, keys: { p256dh: "B".repeat(87), auth: "a".repeat(22) } }; },
      unsubscribe: async () => true,
    };
    PushManager.prototype.subscribe = async () => address as unknown as PushSubscription;
    PushManager.prototype.getSubscription = async () => address as unknown as PushSubscription;
  });
  await signUp(page, `alerts-${info.project.name}`);
  await page.locator(".studio-bell").click();
  const saved = page.waitForResponse((res) => res.url().endsWith("/notifications/push") && res.request().method() === "POST");
  await page.screenshot({ path: info.outputPath("bell.png") });
  await page.getByRole("button", { name: "Allow alerts" }).click();
  expect((await saved).status()).toBe(201);
  await expect(page.getByRole("button", { name: "Allow alerts" })).toHaveCount(0);

  // The news arrives as the browser's service delivers it.
  const devtools = await context.newCDPSession(page);
  const registered = new Promise<string>((resolve) => devtools.on("ServiceWorker.workerRegistrationUpdated", ({ registrations }) => {
    if (registrations[0]) resolve(registrations[0].registrationId);
  }));
  await devtools.send("ServiceWorker.enable");
  await devtools.send("ServiceWorker.deliverPushMessage", {
    origin: new URL(page.url()).origin, registrationId: await registered,
    data: JSON.stringify({ title: "Your order has been shipped", body: "Container OLVU 123", link: "/studio/orders" }),
  });
  const shown = () => page.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).map((n) => [n.title, n.body, (n.data as { link: string }).link]));
  await expect.poll(shown).toEqual([["Your order has been shipped", "Container OLVU 123", "/studio/orders"]]);

  await page.goto("/studio/settings#notifications");
  const alerts = page.getByRole("switch", { name: "Alerts on this device" });
  await expect(alerts).toHaveAttribute("aria-checked", "true");
  const tried = page.waitForResponse((res) => res.url().endsWith("/push/test"));
  await page.getByRole("button", { name: "Try it" }).click();
  expect(await (await tried).json()).toEqual({ sent: 1 });
  await page.locator("#notifications").screenshot({ path: info.outputPath("settings.png") });
  const off = page.waitForResponse((res) => res.url().endsWith("/push/off"));
  await alerts.click();
  expect((await off).ok()).toBe(true);
  await expect(alerts).toHaveAttribute("aria-checked", "false");
});

test("library: the plain background of a logo is removed, and the first file stays", async ({ page }, info) => {
  await signUp(page, `clean-${info.project.name}`);
  await newDesign(page);
  await skipTour(page);
  await page.getByRole("link", { name: "Carton", exact: true }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/carton/);
  await page.getByRole("button", { name: "Choose a logo" }).click();
  const library = page.getByRole("dialog", { name: "Logo and image library" });
  const upload = library.locator('input[type="file"]');
  await upload.setInputFiles(await logoFile(page, "photo"));
  await library.getByRole("button", { name: "Remove the background" }).click();
  const box = library.locator(".studio-clean");
  await expect(box).toContainText("No plain background was found");
  await box.getByRole("button", { name: "Close" }).click();
  await library.getByRole("button", { name: "Delete" }).click();
  await page.locator("dialog.studio-confirm").getByRole("button", { name: "Delete" }).click();
  await expect(library.getByText("No images yet")).toBeVisible();

  await upload.setInputFiles(await logoFile(page));
  await library.getByRole("button", { name: "Remove the background" }).click();
  await expect(box.locator("img")).toHaveCount(2);
  await page.screenshot({ path: info.outputPath("clean.png") });
  await box.getByRole("button", { name: "Save as a new image" }).click();
  await expect(box).toHaveCount(0);
  await expect(library.getByText("logo-transparent.png")).toBeVisible();
  await expect(library.getByText("logo.png", { exact: true })).toBeVisible();
  // The corner of the new picture is really clear, the ring is not, and the inside is left as it was.
  const alpha = await library.locator("li", { hasText: "logo-transparent.png" }).locator("img").evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: 240, height: 240 });
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, 240, 240);
    return [[4, 4], [190, 120], [120, 120]].map(([x, y]) => ctx.getImageData(x!, y!, 1, 1).data[3]);
  });
  expect(alpha).toEqual([0, 255, 255]);
});

/** A finished German label (190 × 160 mm + 3 mm bleed) with two mandatory items left out: storage and lot. */
const LABEL = "e2e/fixtures/label-germany.pdf";

async function readyLabelProject(page: Page, bottle = /Marasca.*(1000|1 L)/i) {
  await page.goto("/studio/designs/new?label=ready");
  await page.getByRole("button", { name: /Private label/ }).click();
  await page.locator("select").nth(1).selectOption({ index: await page.locator("select").nth(1).locator("option").evaluateAll((list, find) => list.findIndex((o) => new RegExp(find, "i").test(o.textContent ?? "")), bottle.source) });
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
  // The flat label comes a moment later and moves the button down.
  await expect(page.locator(".ready-flat")).toBeVisible();
  await page.locator(".logo-tool .calc-foot button").click();
  await expect(page).toHaveURL(/\/studio\//);
  await page.goto("/studio/designs");
  await expect(page.locator(".ready-kept")).toContainText("label-germany.pdf");
});

test("on a shared computer, the next account never sees the label, the designs or the files of the one before", async ({ page }, info) => {
  await page.goto("/en/private-label/logo-preview?label=ready");
  await expect(page.getByRole("radio", { name: "A ready label design" })).toBeChecked();
  await page.locator('.logo-tool input[type="file"]').setInputFiles(LABEL);
  await expect(page.locator(".ready-facts li")).toHaveCount(3);
  // The flat label comes a moment later and moves the button down.
  await expect(page.locator(".ready-flat")).toBeVisible();
  await page.locator(".logo-tool .calc-foot button").click();
  // Not before the Studio has sent the visitor to the login page: that would win over opening the sign-up page.
  await expect(page).toHaveURL(/\/studio\/login/);
  await signUp(page, `first-${info.project.name}`);
  await expect(page.locator(".ready-kept")).toContainText("label-germany.pdf");

  // The login ends without a log out: the label stays with the first account.
  await page.context().clearCookies();
  await signUp(page, `second-${info.project.name}`);
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".ready-kept")).toHaveCount(0);
  await newDesign(page);
  await skipTour(page);
  const design = page.url();

  await page.context().clearCookies();
  await signUp(page, `third-${info.project.name}`);
  await expect(page.locator(".studio-project-empty")).toBeVisible();
  expect((await (await page.request.get("/api/studio/designs")).json()).designs).toEqual([]);
  expect((await page.request.get(`/api/studio/designs/${design.split("/designs/")[1]!.split(/[/?]/)[0]}`)).status()).toBe(404);
});

/** Every tin and PET size: the label the client uploads is shown on that pack in 3D. */
for (const [pack, model] of [["Tin · 250", "tin-250ml"], ["Tin · 500", "tin-500ml"], ["Tin · 750", "tin-750ml"], ["Tin · 1000", "tin-1l"], ["Tin · 2000", "tin-2l"], ["Tin · 5000", "tin-5l"], ["PET · 1000", "pet-1l"], ["PET · 5000", "pet-5l"]] as const) {
  test(`an uploaded label is shown on the ${model} model`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "The same model on both screens.");
    const models: string[] = [];
    page.on("response", (r) => { if (r.url().includes("/studio/models/") && r.ok()) models.push(r.url()); });
    await signUp(page, model);
    await readyLabelProject(page, new RegExp(`^${pack} mL`));
    await page.locator(".ready-drop input").first().setInputFiles(LABEL);
    const width = page.getByLabel("Label width (mm)");
    await expect(width).toHaveValue(/\d/);
    await page.getByLabel("Brand name on the label").fill("Zitouna");
    await page.getByRole("button", { name: "Save and check the label" }).click();
    await expect(page).toHaveURL(/\/studio\/designs\/[a-z0-9]{10,}/);
    await expect(page.locator(".ready-views canvas").first()).toBeVisible();
    await expect.poll(() => models.some((url) => url.includes(`/${model}.glb`))).toBe(true);
    await page.waitForTimeout(2500);
    await page.locator(".ready-views > *").first().screenshot({ path: info.outputPath(`${model}.png`) });
  });
}

test("a file that is not a label is refused with a clear reason", async ({ page }, info) => {
  await signUp(page, `refused-${info.project.name}`);
  await readyLabelProject(page);
  await page.locator(".ready-drop input").first().setInputFiles({ name: "label.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a pdf") });
  await expect(page.locator("form [role=alert]")).toBeVisible();
});

/** The accounts and the approved design come from the test server (olived-backend/src/scripts/e2e-server.ts). */
async function logIn(page: Page, email: string) {
  await page.goto("/studio/login");
  await page.locator('input[name="login"]').fill(email);
  await page.locator('input[type="password"]').fill(PASSWORD);
  await page.locator('form button[type="submit"]').click();
  // The team is sent on from the designs to its own desk.
  await expect(page).toHaveURL(email.startsWith("e2e-admin") ? /\/studio\/admin/ : /\/studio\/(?!login)/);
  await expect(page.locator("main h1").first()).toBeVisible();
  await page.waitForLoadState("networkidle");
}

test("orders: the client orders an approved design, OLIVED adds a paper, the client downloads it and orders again", async ({ page, browser }, info) => {
  const design = `Approved label ${info.project.name}`;
  await logIn(page, `e2e-orders-${info.project.name}@example.com`);
  const { designs } = await (await page.request.get("/api/studio/designs")).json();
  await expect(page.locator(".studio-topbar-site")).toHaveAttribute("href", "/en");
  await page.goto(`/studio/designs/${designs.find((d: { name: string }) => d.name === design).id}/order`);
  await page.getByLabel("Quantity").fill("12000");
  await page.getByLabel(/^City/).fill("Hamburg");
  await page.getByLabel(/Delivery terms|Incoterm/i).selectOption("CIF");
  await page.locator('.wk-order-layout button[type="submit"]').click();
  await expect(page.locator(".wk-order")).toHaveCount(1);

  const office = await browser.newContext({ baseURL: info.project.use.baseURL });
  const admin = await office.newPage();
  await logIn(admin, "e2e-admin@example.com");
  await admin.goto("/studio/admin/orders");
  // A file set before the page is ready is not sent.
  await admin.waitForLoadState("networkidle");
  const card = admin.locator(".wk-order", { hasText: design });
  await card.locator('input[type="file"]').setInputFiles({ name: "Invoice 001.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%test\n") });
  await expect(card.locator(".wk-papers a")).toHaveText("Invoice 001.pdf");
  await card.getByRole("button", { name: "Confirmed" }).click();
  await card.locator('.wk-admin-order button[type="submit"]').click();
  await expect(card.locator('.wk-admin-order [role="status"]')).toBeVisible();
  await admin.screenshot({ path: info.outputPath("admin-orders.png"), fullPage: true });
  await office.close();

  await page.goto("/studio/orders");
  await expect(page.locator(".wk-totals dd")).toHaveText(["1", "1", "1"]);
  const [paper] = await Promise.all([page.waitForEvent("download"), page.locator(".wk-papers a").click()]);
  expect(paper.suggestedFilename()).toBe("Invoice 001.pdf");
  await page.screenshot({ path: info.outputPath("orders.png"), fullPage: true });

  await page.getByRole("link", { name: "Order again" }).click();
  await expect(page.locator(".wk-again")).toBeVisible();
  await expect(page.getByLabel("Quantity")).toHaveValue("12000");
  await expect(page.getByLabel(/^City/)).toHaveValue("Hamburg");
  await page.screenshot({ path: info.outputPath("order-again.png"), fullPage: true });
  await page.locator('.wk-order-layout button[type="submit"]').click();
  await expect(page.locator(".wk-order")).toHaveCount(2);
});

test("admin: a website request gets a status and a note, the list is saved for Excel, and the visitors are shown", async ({ page }, info) => {
  const name = `Desk Buyer ${info.project.name}`;
  const sent = await page.request.post("http://localhost:4100/api/enquiries", {
    data: { source: "contact", fullName: name, company: "Desk Foods", email: "desk@example.com", country: "Japan", interests: ["bulk"], volume: "20 MT", details: { order: "Bulk, organic EVOO · Flexitank · 20 MT", port: "Yokohama" }, message: "First order", page: "/contact", landing: "/market-prices", referrer: "www.google.com", fillMs: 9000 },
  });
  expect(sent.ok()).toBe(true);
  await logIn(page, "e2e-admin@example.com");
  await page.goto(`/studio/admin?tab=enquiries&q=${encodeURIComponent(name)}`);
  await page.waitForLoadState("networkidle");
  const row = page.locator("#enquiries > li", { hasText: name });
  await row.locator("summary").click();
  await expect(row.locator(".admin-origin")).toContainText("/market-prices");
  await expect(row.getByRole("heading", { name: "Bulk olive oil" })).toBeVisible();
  // The answers are read one by one, not as a block of text.
  await expect(row.locator(".wk-items tbody tr")).toContainText(/Flexitank.*20 Tonnes/);
  await expect(row.locator(".wk-order-facts")).toContainText("Yokohama");
  await expect(row.locator(".wk-words")).toHaveText("First order");
  // The answer is written here, with files. When the sending fails, nothing is lost.
  await row.getByRole("link", { name: "Reply by email" }).click();
  const answer = row.locator(".admin-answer");
  await expect(answer).toBeInViewport();
  await expect(answer.getByRole("button", { name: "Send answer" })).toBeDisabled();
  await answer.locator('input[type="file"]').setInputFiles([
    { name: "Offer.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.7 offer") },
    { name: "mill.jpg", mimeType: "image/jpeg", buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2]) },
    { name: "tool.exe", mimeType: "application/octet-stream", buffer: Buffer.from("MZ") },
  ]);
  await expect(answer.locator(".admin-files li")).toHaveText([/Offer\.pdf1 KB/, /mill\.jpg1 KB/, /not accepted/]);
  await answer.getByRole("button", { name: "Remove tool.exe" }).click();
  await expect(answer.getByLabel("Subject")).toHaveValue("Re: Bulk olive oil");
  await answer.getByLabel("Your answer").fill("Hello,\nour offer is attached.");
  await page.screenshot({ path: info.outputPath("admin-answer.png"), fullPage: true });
  await page.route("**/api/studio/admin/enquiries/*/reply", (route) => route.fulfill({ status: 502, json: { error: "The email could not be sent." } }), { times: 1 });
  await answer.getByRole("button", { name: "Send with 2 files" }).click();
  await expect(answer.getByRole("alert")).toContainText("could not be sent");
  await expect(answer.getByLabel("Your answer")).toHaveValue("Hello,\nour offer is attached.");
  await expect(answer.locator(".admin-files li")).toHaveCount(2);
  // Tried again, it leaves: the request is answered, and shows what was sent. (The test server's mailer sends nothing.)
  await answer.getByRole("button", { name: "Send with 2 files" }).click();
  await expect(page).toHaveURL(/q=OLV-/);
  await expect(row.locator(".admin-sent")).toContainText(/our offer is attached\.\s*Offer\.pdfmill\.jpg/);
  await expect(row.locator(".admin-files li")).toHaveCount(0);
  await expect(row.locator(".admin-org-counts")).toContainText("Answered");
  // Back to the list of new requests, for the rest.
  await row.getByRole("button", { name: "New", exact: true }).click();
  await expect(row.locator(".admin-org-counts")).toContainText("New");
  await page.goto(`/studio/admin?tab=enquiries&q=${encodeURIComponent(name)}`);
  await page.waitForLoadState("networkidle");
  await row.locator("summary").click();
  await expect(row).not.toContainText("Item 1");
  await row.getByLabel(/^Our note/).fill("Offer sent by email");
  await row.getByRole("button", { name: "Save note" }).click();
  await expect(row.locator('.admin-enquiry-action [role="status"]')).toHaveText("Saved");
  await page.screenshot({ path: info.outputPath("admin-enquiries.png"), fullPage: true });
  await row.getByRole("button", { name: "Won", exact: true }).click();
  // It leaves the list of new requests and is found under Won.
  await expect(row).toHaveCount(0);
  await page.locator(".admin-chip", { hasText: /^Won/ }).first().click();
  await expect(row).toContainText("Won");
  await row.locator("summary").click();
  await expect(row.getByLabel(/^Our note/)).toHaveValue("Offer sent by email");
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download for Excel" }).click()]);
  expect(file.suggestedFilename()).toMatch(/^olived-enquiries-.*\.csv$/);

  // When the team is reminded of a request without an answer.
  await page.goto("/studio/settings#notifications");
  const remind = page.locator(".set-remind");
  await expect(remind.locator(".set-days button")).toHaveText(["1 day", "3 days", "7 days", "15 days", "30 days"]);
  // One choice for the whole team, so only one of the screens tested side by side changes it.
  if (info.project.name === "desktop") {
    const day = remind.getByRole("button", { name: "15 days" });
    for (const on of ["false", "true"]) {
      const saved = page.waitForResponse((r) => r.url().endsWith("/enquiries/reminders") && r.request().method() === "POST");
      await day.click();
      expect((await saved).ok()).toBe(true);
      await page.reload();
      await expect(day).toHaveAttribute("aria-pressed", on);
    }
  }
  await remind.getByRole("button", { name: "Send a test" }).click();
  await expect(remind.getByRole("status")).toContainText("Test sent to");
  await remind.screenshot({ path: info.outputPath("reminders.png") });

  await page.goto("/studio/admin?tab=visitors&days=7");
  await expect(page.locator(".admin-day")).toHaveCount(7);
  await expect(page.locator(".admin-box", { hasText: "First page of people who wrote" })).toContainText("/market-prices");
  // This visit too has a device: the pages of the site the tests open are counted.
  await page.request.post("http://localhost:4100/api/visits", {
    headers: { "User-Agent": `Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1 ${info.project.name}` },
    data: { path: "/contact", locale: "en", timeZone: "Asia/Tokyo", touch: true },
  });
  await page.reload();
  await expect(page.locator(".admin-box", { hasText: "Phone or computer" })).toContainText(/Phone · \d+%/);
  await expect(page.locator(".admin-box", { hasText: "Systems" })).toContainText("iPhone");
  await expect(page.locator(".admin-box", { hasText: "Browsers" })).toContainText("Safari");
  // A visit that ChatGPT sent, then the list of requests without an answer (this one is new: not late yet).
  await page.request.post("http://localhost:4100/api/visits", {
    headers: { "User-Agent": `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 ${info.project.name}-ai` },
    data: { path: "/quality", locale: "en", referrer: "chatgpt.com", timeZone: "Europe/Berlin" },
  });
  await page.reload();
  await expect(page.locator(".admin-box", { hasText: "AI assistants (visits)" })).toContainText("ChatGPT");
  await page.screenshot({ path: info.outputPath("admin-visitors.png"), fullPage: true });
  await page.goto(`/studio/admin?tab=enquiries&state=waiting&q=${encodeURIComponent(name)}`);
  await expect(page.locator(".admin-chip", { hasText: /^No answer yet/ })).toBeVisible();
  await expect(page.locator("#enquiries > li", { hasText: name })).toHaveCount(0);
});

test("password code: the email's button opens the page with the code filled in, and a pasted code may have spaces", async ({ page }) => {
  await page.goto("/studio/forgot?email=buyer%40example.com#code=351207");
  const code = page.locator(".studio-code-input");
  await expect(code).toHaveValue("351207");
  await code.fill("4 8 1 9 0 2");
  await expect(code).toHaveValue("481902");
  await page.goto("/studio/forgot?email=buyer%40example.com");
  await expect(code).toHaveValue("");
});

test("reference: the Copy button of an email opens a page that copies it, and nothing else", async ({ page, context, browserName }) => {
  // Safari copies only after a tap, and shows a test nothing of what was copied.
  const safari = browserName === "webkit";
  if (!safari) await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/studio/reference#OLV-261228-30A425");
  await expect(page.locator(".wk-ref-code")).toHaveText("OLV-261228-30A425");
  if (safari) await page.locator(".wk-copy").click();
  await expect(page.getByText("You can go back to your email")).toBeVisible();
  if (!safari) expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("OLV-261228-30A425");
  await page.goto("/studio/reference#Call-0900-123");
  await expect(page.locator(".wk-copy")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("0900");
});

test("My OLIVED: the emailed code opens the website requests, and the client follows the steps of an order added by the team", async ({ page, browser, browserName }, info) => {
  const email = `e2e-track-${info.project.name}@example.com`;
  // The code is already in the test database (e2e-server.ts): asking for a new one is answered here.
  await page.route("**/api/studio/orders/email-code", (route) => route.fulfill({ json: { success: true } }));
  await page.goto("/studio/login?to=orders");
  await expect(page.locator('.studio-auth-switch a')).toHaveAttribute("href", "/studio/register?to=orders");
  await page.locator('input[name="login"]').fill(email);
  await page.locator('input[name="password"]').fill("Grove-olives-label-2026");
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/studio\/orders$/);
  await page.waitForLoadState("networkidle");

  // Nothing is shown, not even a number, before the address is confirmed.
  await expect(page.locator(".wk-request")).toHaveCount(0);
  await expect(page.locator(".wk-totals dd")).toHaveText(["0", "0", "0"]);
  await page.getByRole("button", { name: "Send me the code" }).click();
  await page.getByLabel("6-digit code").fill("111111");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.locator('.wk-confirm [role="alert"]')).toContainText("wrong or has expired");
  // The way of the email: its button brings the code.
  await page.goto("/studio/orders#code=246810");
  await page.reload();
  await expect(page.getByLabel("6-digit code")).toHaveValue("246810");
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.locator(".wk-request")).toHaveCount(1);
  await expect(page.locator(".wk-request")).toContainText("Received");
  await expect(page.locator(".wk-items tbody tr")).toHaveText(/ORZETA Sun.*Glass.*750 ml.*4 pallets/);
  await expect(page.locator(".wk-request .wk-order-facts")).toContainText("Online shop");
  await expect(page.locator(".wk-words")).toHaveText("First request");
  await expect(page.locator(".wk-request")).not.toContainText("Item 1:");
  await expect(page.locator('.wk-steps [aria-current="step"]')).toHaveText("Received");
  // The reference is copied, and written already in a message to OLIVED.
  const reference = (await page.locator(".wk-ref-code").innerText()).trim();
  expect(reference).toMatch(/^OLV-\d{6}-[0-9A-F]{6}$/);
  if (browserName !== "webkit") await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator(".wk-ref-copy").click();
  await expect(page.locator(".wk-ref-copy")).toContainText("Copied");
  if (browserName !== "webkit") expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(reference);
  await expect(page.locator(".wk-ref-ask a").first()).toHaveAttribute("href", new RegExp(`^mailto:.*${reference}`));
  await expect(page.locator(".wk-ref-ask a").last()).toHaveAttribute("href", new RegExp(`^https://wa\\.me/.*${reference}`));

  const office = await browser.newContext({ baseURL: info.project.use.baseURL });
  const admin = await office.newPage();
  await logIn(admin, "e2e-admin@example.com");
  await admin.goto("/studio/admin/orders?list=requests");
  await admin.waitForLoadState("networkidle");
  await admin.getByText("Add an order agreed by email or phone").click();
  const company = `Phone order ${info.project.name}`;
  await admin.locator('input[name="fullName"]').fill("Track Client");
  await admin.locator('input[name="company"]').fill(company);
  await admin.locator('input[name="email"]').fill(email);
  await admin.locator('input[name="country"]').fill("Germany");
  await admin.locator('input[name="volume"]').fill("22 t");
  await admin.getByRole("button", { name: "Add the order" }).click();
  const card = admin.locator(".wk-request", { hasText: company });
  await expect(card).toContainText("Has an account");
  await card.getByText("Update the steps").click();
  await card.getByRole("button", { name: "Shipped" }).click();
  await card.getByLabel("Container or parcel number").fill("TEST1234567");
  await pickDate(card.getByRole("combobox", { name: "Expected arrival" }), "2030-02-01");
  await card.getByRole("button", { name: "Save the step" }).click();
  await expect(card.locator('.wk-track-admin [role="status"]')).toHaveText("Saved");
  await card.locator('input[type="file"]').setInputFiles({ name: "Bill of lading.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%test\n") });
  await expect(card.locator(".wk-papers a")).toHaveText("Bill of lading.pdf");
  await admin.screenshot({ path: info.outputPath("admin-requests.png") });
  // The team pastes the reference and reads the request, answered or not.
  await admin.goto(`/studio/admin?tab=enquiries&state=lost&q=${reference}`);
  await expect(admin.locator("#enquiries > li")).toHaveCount(1);
  await expect(admin.locator("#enquiries .wk-ref-code")).toHaveText(reference);
  await office.close();

  await page.reload();
  const order = page.locator(".wk-request", { hasText: "22 t" });
  await expect(order.locator('.wk-steps [aria-current="step"]')).toContainText("Shipped");
  await expect(order).toContainText("TEST1234567");
  await expect(order).toContainText("Feb 1, 2030");
  await page.locator(".wk-find input").fill(reference);
  await expect(page.locator(".wk-request")).toHaveCount(1);
  await expect(page.locator(".wk-request")).toContainText("First request");
  await page.locator(".wk-find input").fill("");
  const [paper] = await Promise.all([page.waitForEvent("download"), order.locator(".wk-papers a").click()]);
  expect(paper.suggestedFilename()).toBe("Bill of lading.pdf");
  await expect(order.getByRole("link", { name: "Order again" })).toHaveAttribute("href", /\/en\/contact\?interest=bulk&topic=.*#enquiry/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({ path: info.outputPath("my-olived.png"), fullPage: true });
});

test("director: an own dashboard, hidden from admins, that blocks and deletes people and hides and deletes pages", async ({ page, browser, request }, info) => {
  // Each screen size changes its own pages, and no other test opens these: the runs share one website.
  const [hidden, close] = ({
    phone: ["/buyers/food-manufacturers", "/maison/history"],
    iphone: ["/buyers/foodservice", "/guides/start-private-label"],
  } as Record<string, [string, string]>)[info.project.name] ?? ["/quality/trust-centre", "/maison/groves-and-mill"];
  const hide = { path: hidden };
  const name = `Leaving ${info.project.name}`;
  const email = `e2e-leaving-${Date.now()}@example.com`;
  expect((await request.post("/api/studio/auth/register", { data: { name, company: name, email, password: PASSWORD } })).ok()).toBe(true);

  await logIn(page, "e2e-director@example.com");
  await expect(page).toHaveURL(/\/studio\/director$/);
  await expect(page.locator(".admin-list").first()).toContainText("Test Director");
  await page.screenshot({ path: info.outputPath("director.png"), fullPage: true });

  // People: block, unblock, delete.
  await page.goto(`/studio/director?tab=people&q=${encodeURIComponent(email)}`);
  const row = page.locator(".dir-person");
  await expect(row).toHaveCount(1);
  await row.getByRole("button", { name: "Block" }).click();
  await page.locator(".studio-confirm").getByRole("button", { name: "Block" }).click();
  await expect(row).toContainText("Blocked");
  expect((await request.get("/api/studio/auth/me")).status()).toBe(401);
  expect((await request.post("/api/studio/auth/login", { data: { login: email, password: PASSWORD } })).status()).toBe(423);
  await row.getByRole("button", { name: "Unblock" }).click();
  await expect(row).not.toContainText("Blocked");
  await page.goto("/studio/director?tab=people");
  await expect(row.first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("director-people.png"), fullPage: true });
  await page.goto(`/studio/director?tab=people&q=${encodeURIComponent(email)}`);
  await expect(row).toHaveCount(1);
  await row.getByRole("button", { name: "Delete" }).click();
  await row.getByRole("button", { name: "Delete account" }).click();
  await expect(row).toHaveCount(0);

  // A new reviewer gets a first password.
  await page.goto("/studio/director?tab=people");
  await expect(row.first()).toBeVisible();
  await page.getByText("Add someone to the OLIVED team").click();
  await page.locator('.dir-add input[name="name"]').fill("New Reviewer");
  await page.locator('.dir-add input[name="email"]').fill(`e2e-reviewer-${Date.now()}@example.com`);
  await page.locator(".dir-add button").click();
  await expect(page.locator(".dir-password")).toHaveText(/^[\w-]{16}$/);

  // Pages: one hidden, one deleted.
  await page.goto("/studio/director?tab=pages");
  // Not "networkidle": from the second page on, the browser keeps the links it already has in its cache as open requests.
  const choose = async (path: string, to: string) => {
    const line = page.locator(".dir-page", { hasText: path });
    await expect(async () => {
      await page.getByLabel("Find a page").fill("");
      await page.getByLabel("Find a page").fill(path);
      await expect(line).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 10_000 });
    await line.getByRole("button", { name: to }).click();
    await expect(page.locator(".dir-toast")).toContainText("Saved");
    await expect(line.getByRole("button", { name: to })).toHaveAttribute("aria-pressed", "true");
  };
  try {
    await choose(hide.path, "Hidden");
    await choose(close, "Deleted");
    await page.getByLabel("Find a page").fill("");
    await page.screenshot({ path: info.outputPath("director-pages.png"), fullPage: true });

    const site = await browser.newContext({ baseURL: info.project.use.baseURL });
    const visitor = await site.newPage();
    await expect(async () => {
      expect((await site.request.get(`/en${close}`, { maxRedirects: 0 })).status()).toBe(307);
    }).toPass({ timeout: 15_000 });
    await visitor.goto(`/en${close}`);
    await expect(visitor).toHaveURL(new RegExp(`/en/${close.split("/")[1]}$`));
    // Pages are renewed behind the visitors: the next visits get the new menus.
    // Gone from the menu, the footer and the sitemap, and no button inside a page leads there.
    const gone = [hide.path, close].map((path) => `a[href="/en${path}"]`).join(",");
    await expect(async () => {
      await visitor.goto("/en");
      expect(await visitor.locator("header, footer").locator(gone).count()).toBe(0);
      expect(await (await site.request.get("/sitemap.xml")).text()).not.toContain(`/en${close}<`);
    }).toPass({ timeout: 20_000 });
    for (const path of ["/en", "/en/maison"]) {
      await expect(async () => {
        await visitor.goto(path);
        await expect(visitor.locator("main").locator(gone).filter({ visible: true })).toHaveCount(0, { timeout: 2_000 });
      }).toPass({ timeout: 20_000 });
    }
    // The hidden page still opens, for people only.
    const hidden = await site.request.get(`/en${hide.path}`);
    expect(hidden.status()).toBe(200);
    expect(hidden.headers()["x-robots-tag"]).toBe("noindex");
    const sitemap = await (await site.request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain(`/en${hide.path}<`);
    expect(sitemap).not.toContain(`/en${close}<`);
    expect(sitemap).toContain("/en/quality/laboratory<");
    await site.close();
  } finally {
    await choose(hide.path, "Shown");
    await choose(close, "Shown");
  }
  await expect(async () => {
    expect((await request.get(`/en${close}`, { maxRedirects: 0 })).status()).toBe(200);
  }).toPass({ timeout: 15_000 });
  await expect(async () => {
    expect(await (await request.get("/en")).text()).toContain(`href="/en${close}"`);
  }).toPass({ timeout: 20_000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);

  // An admin finds no trace of it.
  const office = await browser.newContext({ baseURL: info.project.use.baseURL });
  const admin = await office.newPage();
  await logIn(admin, "e2e-admin@example.com");
  await expect(admin).toHaveURL(/\/studio\/admin$/);
  // The whole list, not only its first twenty.
  await admin.goto("/studio/admin?tab=users&users=100");
  await expect(admin.locator("#users")).toContainText("e2e-admin@example.com");
  await expect(admin.locator("body")).not.toContainText(/director/i);
  await admin.goto("/studio/director");
  await expect(admin.locator(".admin-tabs")).toHaveCount(0);
  await expect(admin.locator("body")).toContainText("404");
  await office.close();
});

test("content control: the owner hides a design and a notification, shows them again and deletes them", async ({ page, browser }, info) => {
  const tag = `control-${info.project.name}`;
  const email = await signUp(page, tag);
  await newDesign(page);
  await skipTour(page);
  const { designs } = await (await page.request.get("/api/studio/designs")).json();
  expect(designs).toHaveLength(1);
  const owned = async () => (await (await page.request.get("/api/studio/designs")).json()).designs.length;

  const office = await browser.newContext({ baseURL: info.project.use.baseURL });
  const owner = await office.newPage();
  await logIn(owner, "e2e-director@example.com");
  await expect(owner).toHaveURL(/\/studio\/director$/);
  await owner.getByRole("link", { name: /Content/ }).first().click();
  await expect(owner.locator(".dir-item").first()).toBeVisible();
  await owner.screenshot({ path: info.outputPath("content-all.png") });

  // The design: hidden from its client, then shown again.
  await owner.goto(`/studio/director?tab=content&kind=designs&q=${encodeURIComponent(email)}`);
  const row = owner.locator(".dir-item").filter({ visible: true });
  await expect(row).toHaveCount(1);
  await row.getByRole("button", { name: "Hide" }).click();
  await expect(owner.locator(".dir-toast")).toHaveText("Hidden: 1 design.");
  await expect(row.locator(".admin-pill")).toHaveText("Hidden");
  expect(await owned()).toBe(0);
  await row.getByRole("button", { name: "Show again" }).click();
  await expect(row.locator(".admin-pill")).toHaveCount(0);
  expect(await owned()).toBe(1);

  // A message from the team rings the client's bell; the owner takes that notification away.
  expect((await owner.request.post(`/api/studio/admin/designs/${designs[0].id}/messages`, { data: { body: "Please look at the back label" }, headers: { Origin: info.project.use.baseURL! } })).status()).toBe(201);
  const bell = async () => (await (await page.request.get("/api/studio/notifications")).json()).notifications.length;
  expect(await bell()).toBe(1);
  await owner.goto(`/studio/director?tab=content&kind=notifications&q=${encodeURIComponent(email)}`);
  await expect(row).toHaveCount(1);
  await owner.getByLabel("Choose all").check();
  await expect(owner.locator(".dir-pick")).toContainText("1 chosen");
  await owner.screenshot({ path: info.outputPath("content-chosen.png") });
  await owner.getByRole("button", { name: "Delete 1", exact: true }).click();
  await owner.locator(".studio-confirm").getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
  expect(await bell()).toBe(0);

  await owner.goto(`/studio/director?tab=content&kind=designs&q=${encodeURIComponent(email)}`);
  await row.getByRole("button", { name: "Delete" }).click();
  await expect(owner.locator(".studio-confirm")).toContainText("for good");
  await owner.locator(".studio-confirm").getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
  expect(await owned()).toBe(0);
  expect(await owner.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  await office.close();
});

test("director: locks options and the whole Studio, stops emails, and reads the database", async ({ page, browser }, info) => {
  await signUp(page, `locks-${info.project.name}`);
  await newDesign(page);
  await skipTour(page);
  const share = page.getByRole("button", { name: "Share" }).filter({ visible: true });
  const styles = page.locator('.le-rail-item[data-key="styles"]').filter({ visible: true });
  const carton = page.getByRole("link", { name: "Carton", exact: true }).filter({ visible: true });
  await expect(share).toHaveCount(1);
  await expect(styles).toHaveCount(1);
  const editor = page.url();

  const office = await browser.newContext({ baseURL: info.project.use.baseURL });
  const owner = await office.newPage();
  await logIn(owner, "e2e-director@example.com");
  await expect(owner).toHaveURL(/\/studio\/director$/);
  const lock = async (name: string, to: string) => {
    const button = owner.getByRole("group", { name, exact: true }).getByRole("button", { name: to });
    const sure = owner.locator(".studio-confirm").getByRole("button", { name: "Close the Studio" });
    // Again if the page was not ready for the first click yet.
    await expect(async () => {
      if (await sure.isHidden()) await button.click({ timeout: 2000 });
      if (name === "The whole Studio" && to !== "Everyone") await sure.click({ timeout: 2000 });
      await expect(button).toHaveAttribute("aria-pressed", "true", { timeout: 2000 });
    }).toPass();
  };
  try {
    await owner.goto("/studio/director?tab=controls");
    await expect(owner.locator(".dir-master")).toContainText("The Studio is open");
    await lock("Share links", "Only me");
    await lock("Styles", "Only me");
    await lock("Shipping carton", "Team");
    await owner.screenshot({ path: info.outputPath("controls.png"), fullPage: true });
    // The client's buttons are gone, and the page behind one sends them back.
    await page.reload();
    await expect(page.locator(".le-workspace")).toBeVisible();
    await expect(share).toHaveCount(0);
    await expect(styles).toHaveCount(0);
    await expect(carton).toHaveCount(0);
    await page.goto(`${editor.split("?")[0]}/carton`);
    await expect(page).toHaveURL(/\/studio\/designs$/);

    // The whole Studio: the client only reads that it is closed.
    await lock("The whole Studio", "Only me");
    await page.goto("/studio/designs");
    await expect(page.locator(".studio-closed").filter({ visible: true })).toContainText("The Studio is closed for now");
    await expect(page.locator(".studio-shell").filter({ visible: true })).toHaveCount(0);
    await page.screenshot({ path: info.outputPath("closed.png") });
    // Also from a page that asks the server for nothing locked.
    await page.goto("/studio/help");
    await expect(page).toHaveURL(/\/studio\/closed$/);
    await lock("The whole Studio", "Everyone");
    await page.reload();
    await expect(page.getByRole("heading", { name: /packaging projects/i }).filter({ visible: true })).toBeVisible();

    // One kind of email off and on again, and an address blocked and opened.
    await owner.goto("/studio/director?tab=emails");
    const prices = owner.getByRole("switch", { name: "Price alerts" });
    await expect(async () => {
      if (await prices.getAttribute("aria-checked") === "true") await prices.click({ timeout: 2000 });
      await expect(prices).toHaveAttribute("aria-checked", "false", { timeout: 2000 });
    }).toPass();
    await owner.getByLabel("Address to block").fill("@blocked.example.org");
    await owner.getByRole("button", { name: "Block", exact: true }).click();
    await expect(owner.getByText("@blocked.example.org", { exact: true })).toBeVisible();
    await owner.screenshot({ path: info.outputPath("emails.png"), fullPage: true });
    await owner.getByRole("button", { name: "Unblock" }).click();
    await expect(owner.getByText("No address is blocked.")).toBeVisible();
    await prices.click();
    await expect(prices).toHaveAttribute("aria-checked", "true");

    await owner.goto("/studio/director?tab=data&table=users&q=e2e-admin");
    await expect(owner.locator(".dir-data tbody tr").filter({ visible: true })).toHaveCount(1);
    await expect(owner.locator(".dir-data")).toContainText("e2e-admin@example.com");
    await owner.screenshot({ path: info.outputPath("data.png"), fullPage: true });
    expect(await owner.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  } finally {
    for (const key of ["studio", "share", "styles", "carton"]) await owner.request.post("/api/studio/director/options", { data: { key, access: "EVERYONE" }, headers: { Origin: info.project.use.baseURL! } });
    await owner.request.post("/api/studio/director/emails", { data: {}, headers: { Origin: info.project.use.baseURL! } });
    await office.close();
  }
});

test("login of the team: after the password, the code from the email", async ({ page }) => {
  // The server's side is tested in olived-backend (security.test.ts); here it answers as it does in production.
  const sent: Record<string, string>[] = [];
  await page.route("**/api/studio/auth/login", async (route) => {
    const body = route.request().postDataJSON() as Record<string, string>;
    sent.push(body);
    if (!body.code) return route.fulfill({ status: 202, json: { codeNeeded: true } });
    if (body.code !== "135790") return route.fulfill({ status: 400, json: { error: "This code is wrong or has expired." } });
    return route.continue({ postData: JSON.stringify({ login: body.login, password: body.password }) });
  });
  await page.goto("/studio/login");
  await page.locator('input[name="login"]').fill("e2e-admin@example.com");
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator(".studio-auth-submit").click();
  const code = page.locator(".studio-code-input");
  await expect(code).toBeFocused();
  await expect(page.locator(".studio-auth-submit")).toBeDisabled();
  await code.fill("111 222");
  await page.locator(".studio-auth-submit").click();
  await expect(page.locator(".studio-auth-alert")).toContainText("wrong");
  await page.locator(".studio-reset-links button").first().click();
  await expect(code).toHaveValue("");
  await code.fill("135790");
  await page.locator(".studio-auth-submit").click();
  await expect(page).toHaveURL(/\/studio\/admin/);
  expect(sent.map((s) => s.code)).toEqual([undefined, "111222", undefined, "135790"]);
  expect(sent.every((s) => s.login === "e2e-admin@example.com" && s.password === PASSWORD)).toBe(true);
});

test("protection headers: private pages are not kept or listed, and nobody may frame the site", async ({ request }) => {
  const at = async (path: string) => (await request.get(path, { maxRedirects: 0 })).headers();
  const home = await at("/en");
  expect(home["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(home["strict-transport-security"]).toBeTruthy();
  expect(home["x-content-type-options"]).toBe("nosniff");
  expect(home["x-powered-by"]).toBeUndefined();
  expect(home["x-robots-tag"]).toBeUndefined();
  for (const path of ["/studio/designs", "/studio/admin", "/studio/share/not-a-link"]) {
    const headers = await at(path);
    expect(headers["cache-control"], path).toContain("no-store");
    expect(headers["x-robots-tag"], path).toContain("noindex");
  }
  const contact = await request.get("/.well-known/security.txt");
  expect(await contact.text()).toContain("mailto:contact@olived.tn");
});
