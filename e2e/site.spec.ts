import { expect, test, type Page } from "@playwright/test";

/**
 * Browser tests of the public website: the enquiry form, the menu, the redirects and the links.
 * Every enquiry is answered by the test itself, so nothing is stored and no email is sent.
 */
const ENQUIRIES = "**/api/enquiries";

async function answerEnquiries(page: Page, status = 200, body: object = { success: true, mailed: true, confirmed: true, reference: "OLV-TEST" }) {
  const sent: Record<string, unknown>[] = [];
  await page.route(ENQUIRIES, async (route) => {
    const headers = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    sent.push(route.request().postDataJSON());
    return route.fulfill({ status, headers, json: body });
  });
  return sent;
}

async function fillDetails(page: Page) {
  await page.locator('[name="fullName"]').fill("Test Buyer");
  await page.locator('[name="company"]').fill("Test Company");
  await page.locator('[name="email"]').fill("buyer@example.com");
  await page.locator('[name="country"]').fill("Germany");
}

for (const type of ["bulk", "privateLabel", "packaged", "distributor", "sample", "general"]) {
  test(`enquiry: ${type} is sent and confirmed`, async ({ page }) => {
    const sent = await answerEnquiries(page);
    await page.goto(`/en/contact?interest=${type}`);
    await expect(page.locator(`[name="buyerType"][value="${type}"]`)).toBeChecked();
    await fillDetails(page);
    await page.locator('.quote-form [type="submit"]').click();
    await expect(page.locator(".quote-done")).toContainText("OLV-TEST");
    expect(sent).toHaveLength(1);
    expect(sent[0]!.interests).toEqual([type]);
  });
}

test("enquiry: missing details are explained and nothing is sent", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/contact?interest=general");
  await page.locator('.quote-form [type="submit"]').click();
  await expect(page.locator('[name="fullName"]')).toBeFocused();
  await expect(page.locator('.quote-form [aria-invalid="true"]')).toHaveCount(4);
  expect(sent).toHaveLength(0);
});

test("enquiry: no confirmation when the server refuses", async ({ page }) => {
  await answerEnquiries(page, 500, { success: false });
  await page.goto("/en/contact?interest=general");
  await fillDetails(page);
  await page.locator('.quote-form [type="submit"]').click();
  await expect(page.locator('.quote-form [role="alert"]')).toBeVisible();
  await expect(page.locator(".quote-done")).toHaveCount(0);
  await expect(page.locator('[name="fullName"]')).toHaveValue("Test Buyer");
});

test("enquiry: a choice made on another page arrives in the form", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/contact?interest=bulk&grade=Organic&format=Flexitank");
  await expect(page.locator('[name="organicPreference"]')).toHaveValue("Organic");
  await expect(page.locator('[name="format"]')).toHaveValue("Flexitank");
  await fillDetails(page);
  await page.locator('.quote-form [type="submit"]').click();
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(sent[0]).toMatchObject({ organicPreference: "Organic", format: "Flexitank" });
});

test("enquiry: a format picked in the bulk table fills the form below it", async ({ page }) => {
  await page.goto("/en/bulk-olive-oil");
  await page.locator("#formats a.ux-button-text").nth(3).click();
  await expect(page.locator('[name="format"]')).toHaveValue("Flexitank");
});

test("the old buyers address leads to the solutions", async ({ page }) => {
  await page.goto("/en/buyers");
  await expect(page).toHaveURL(/\/en\/solutions$/);
  await page.goto("/buyers");
  await expect(page).toHaveURL(/\/solutions$/);
});

test("every internal link of the site answers", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "once is enough");
  test.setTimeout(600_000);
  const seen = new Set<string>(["/en"]);
  const queue = ["/en"];
  const broken: string[] = [];
  const anchors: string[] = [];
  while (queue.length) {
    const path = queue.shift()!;
    const res = await request.get(path);
    if (!res.ok()) {
      broken.push(`${res.status()} ${path}`);
      continue;
    }
    if (!(res.headers()["content-type"] ?? "").includes("text/html")) continue;
    const html = await res.text();
    for (const [, raw] of html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g)) {
      const href = raw!.replace(/&amp;/g, "&");
      if (href.startsWith("#") && href.length > 1 && !html.includes(`id="${href.slice(1)}"`)) anchors.push(`${path} ${href}`);
      if (!href.startsWith("/") || href.startsWith("//") || href.startsWith("/studio")) continue;
      const clean = href.split(/[?#]/)[0]!;
      // One language is enough: the routes are the same in all of them.
      if (/^\/(fr|de|es|it|pt|nl|ar|tr|ru|ja|ko|zh-Hant)(\/|$)/.test(clean) || seen.has(clean)) continue;
      seen.add(clean);
      queue.push(clean);
    }
  }
  expect(seen.size).toBeGreaterThan(30);
  expect(broken).toEqual([]);
  expect([...new Set(anchors)]).toEqual([]);
  await page.close();
});

test("menu: opens, closes and gives the focus back with the keyboard", async ({ page }, info) => {
  await page.goto("/en");
  if (info.project.name === "desktop") {
    const caret = page.locator(".nav-caret").first();
    await caret.focus();
    await page.keyboard.press("Enter");
    await expect(caret).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(caret).toHaveAttribute("aria-expanded", "false");
  } else {
    const toggle = page.locator(".mobile-toggle");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#mobile-nav-overlay a").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await toggle.click();
    await page.locator("#mobile-nav-overlay .mobile-nav-link").first().click();
    await expect(page).toHaveURL(/\/en\/solutions$/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
});

test("Arabic reads from right to left without sideways scrolling", async ({ page }) => {
  for (const path of ["/ar", "/ar/solutions", "/ar/bulk-olive-oil", "/ar/contact"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  }
});

test("home: the statements change by themselves, stop on request and stay still with reduced motion", async ({ page }) => {
  await page.goto("/en");
  const bars = page.locator(".ux-statements-bar");
  await expect(page.locator(".ux-statements p.is-on")).toHaveCount(1);
  await expect(bars.nth(1)).toHaveAttribute("aria-current", "true", { timeout: 12_000 });
  await bars.nth(3).click();
  await expect(page.locator(".ux-statements p").nth(3)).toBeVisible();
  await expect(page.locator(".ux-statements p").nth(1)).toBeHidden();
  // The arrows go round: after the last comes the first.
  await page.locator(".ux-statements-arrow").nth(1).click();
  await expect(bars.nth(0)).toHaveAttribute("aria-current", "true");
  await page.locator(".ux-statements-arrow").nth(0).click();
  await expect(bars.nth(3)).toHaveAttribute("aria-current", "true");
  await page.locator(".ux-statements-pause").click();
  await page.waitForTimeout(8_000);
  await expect(bars.nth(3)).toHaveAttribute("aria-current", "true");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.waitForTimeout(8_000);
  await expect(bars.nth(0)).toHaveAttribute("aria-current", "true");
  await bars.nth(2).click();
  await expect(page.locator(".ux-statements p").nth(2)).toBeVisible();
});
