import { expect, test, type Page } from "@playwright/test";

/**
 * Browser tests of the public website: the enquiry form, the menu, the documents, the languages, the
 * redirects and the links. Enquiries are answered by the test itself, so nothing is stored and no
 * email is sent; the last enquiry test uses the test server (playwright.config.ts: test database, no email).
 */
const ENQUIRIES = "**/api/enquiries";
const ARTWORK = "**/api/enquiries/artwork";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type, x-file-name" };
const ACCEPTED = { success: true, mailed: true, confirmed: true, reference: "OLV-TEST" };

async function answerEnquiries(page: Page, status = 200, body: object = ACCEPTED) {
  const sent: Record<string, unknown>[] = [];
  await page.route(ENQUIRIES, async (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    sent.push(route.request().postDataJSON());
    return route.fulfill({ status, headers: CORS, json: body });
  });
  return sent;
}

async function fillDetails(page: Page) {
  await page.locator('[name="fullName"]').fill("Test Buyer");
  await page.locator('[name="company"]').fill("Test Company");
  await page.locator('[name="email"]').fill("buyer@example.com");
  await page.locator('[name="country"]').fill("Germany");
}
const category = (page: Page, type: string) => page.locator(`.quote-type:has([value="${type}"]):visible`).click();
const review = (page: Page) => page.locator('.quote-form [type="submit"]').click();
const send = (page: Page) => page.locator(".quote-review .btn-gold").click();
const pdf = { name: "label.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%test\n") };

/** What each category asks: [field, answer], a list of ticks, or a choice. */
const FORMS: Record<string, { fill: [string, string][]; pick?: [string, string][]; tick?: [string, string][]; expected: object }> = {
  bulk: {
    fill: [["quantity", "40"], ["destination", "Japan"], ["port", "Yokohama"], ["requiredBy", "2027-03"], ["targetSpec", "Acidity 0.3"], ["message", "First order"]],
    pick: [["organicPreference", "Organic"], ["unit", "Litres"], ["format", "Flexitank"], ["incoterm", "FOB"]],
    expected: {
      organicPreference: "Organic", volume: "40 Litres", format: "Flexitank", targetSpec: "Acidity 0.3", message: "First order",
      details: { destination: "Japan", port: "Yokohama", incoterm: "FOB", requiredBy: "2027-03" },
    },
  },
  packaged: {
    fill: [["orderSize", "2 pallets"], ["destination", "France"]],
    pick: [["businessType", "Importer"]],
    tick: [["products", "ORZETA Sun"], ["products", "ORZETA Organic"], ["formats", "Glass"]],
    expected: { volume: "2 pallets", details: { products: "ORZETA Sun, ORZETA Organic", formats: "Glass", destination: "France", businessType: "Importer" } },
  },
  distributor: {
    fill: [["territory", "Benelux"], ["channels", "Delicatessens"], ["experience", "Ten years"], ["annualVolume", "2 containers"], ["companySite", "example.com"]],
    tick: [["products", "ORZETA Grove"]],
    expected: { volume: "2 containers", details: { territory: "Benelux", channels: "Delicatessens", experience: "Ten years", products: "ORZETA Grove", companySite: "example.com" } },
  },
  privateLabel: {
    fill: [["capacity", "500 ml"], ["units", "10,000"], ["destination", "Canada"], ["requiredBy", "2027-05"]],
    pick: [["organicPreference", "Conventional"], ["material", "Glass"], ["artwork", "I want a quotation before preparing artwork"]],
    expected: {
      organicPreference: "Conventional", format: "Glass", volume: "10,000 bottles",
      details: { capacity: "500 ml", destination: "Canada", artwork: "I want a quotation before preparing artwork", requiredBy: "2027-05" },
    },
  },
  sample: {
    fill: [["purpose", "Laboratory analysis"], ["destination", "Korea"], ["futureVolume", "1 container"]],
    tick: [["products", "Bulk, organic EVOO"]],
    expected: { details: { products: "Bulk, organic EVOO", purpose: "Laboratory analysis", destination: "Korea", futureVolume: "1 container" } },
  },
  general: { fill: [["subject", "A visit"], ["message", "Can we visit the mill?"]], expected: { message: "Can we visit the mill?", details: { subject: "A visit" } } },
};
const ALL_FIELDS = [...new Set(Object.values(FORMS).flatMap((f) => [...f.fill, ...(f.pick ?? []), ...(f.tick ?? [])].map(([name]) => name)))];

async function fillForm(page: Page, type: string) {
  const form = FORMS[type]!;
  for (const [name, value] of form.fill) await page.locator(`.quote-form [name="${name}"]`).fill(value);
  for (const [name, value] of form.pick ?? []) await page.locator(`.quote-form [name="${name}"]`).selectOption(value);
  for (const [name, value] of form.tick ?? []) await page.locator(`.quote-form [name="${name}"][value="${value}"]`).check();
}

for (const [type, form] of Object.entries(FORMS)) {
  test(`enquiry: ${type} asks its own questions, shows them again and sends them`, async ({ page }) => {
    const sent = await answerEnquiries(page);
    await page.goto(`/en/contact?interest=${type}`);
    await expect(page.locator(`[name="buyerType"][value="${type}"]`)).toBeChecked();
    const asked = [...form.fill, ...(form.pick ?? []), ...(form.tick ?? [])].map(([name]) => name);
    for (const name of ALL_FIELDS) {
      const count = page.locator(`.quote-form [name="${name}"]`);
      if (asked.includes(name)) await expect(count.first()).toBeVisible();
      else if (name !== "message") await expect(count).toHaveCount(0);
    }
    await fillForm(page, type);
    await fillDetails(page);
    await review(page);
    // Nothing leaves before the buyer has read the summary.
    const summary = page.locator(".quote-review");
    await expect(summary).toBeFocused();
    for (const [, value] of form.fill) if (!/^\d{4}-\d{2}$/.test(value)) await expect(summary).toContainText(value);
    await expect(summary).toContainText("buyer@example.com");
    expect(sent).toHaveLength(0);
    await send(page);
    await expect(page.locator(".quote-done")).toContainText("OLV-TEST");
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ interests: [type], ...form.expected });
    expect(Object.keys(sent[0]!.details as object).sort()).toEqual(Object.keys((form.expected as { details: object }).details).sort());
  });
}

test("enquiry: answers survive a change of category, and only the chosen one is sent", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/contact?interest=bulk");
  await fillForm(page, "bulk");
  await category(page, "sample");
  await expect(page).toHaveURL(/interest=sample/);
  await expect(page.locator('[name="port"]')).toHaveCount(0);
  await expect(page.locator('[name="destination"]')).toHaveValue("Japan");
  await category(page, "bulk");
  await expect(page.locator('[name="port"]')).toHaveValue("Yokohama");
  await category(page, "packaged");
  await fillDetails(page);
  await review(page);
  await send(page);
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(sent[0]!.details).toEqual({ destination: "Japan" });
  expect(sent[0]!.format).toBeUndefined();
});

test("enquiry: the summary leads back to the answers", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/contact?interest=packaged");
  await fillForm(page, "packaged");
  await fillDetails(page);
  await review(page);
  await page.locator(".quote-review .btn-outline-light").click();
  await expect(page.locator('[name="orderSize"]')).toHaveValue("2 pallets");
  await page.locator('[name="orderSize"]').fill("3 pallets");
  await review(page);
  await send(page);
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(sent).toHaveLength(1);
  expect(sent[0]!.volume).toBe("3 pallets");
});

test("enquiry: missing details are explained and nothing is sent", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/contact?interest=general");
  await review(page);
  await expect(page.locator('[name="fullName"]')).toBeFocused();
  await expect(page.locator('.quote-form [aria-invalid="true"]')).toHaveCount(5);
  await page.goto("/en/contact");
  await review(page);
  await expect(page.locator('[name="buyerType"]').first()).toBeFocused();
  expect(sent).toHaveLength(0);
});

test("enquiry: no confirmation when the server refuses, and the same request can be sent again", async ({ page }) => {
  let status = 500;
  const sent: Record<string, unknown>[] = [];
  await page.route(ENQUIRIES, (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    sent.push(route.request().postDataJSON());
    return route.fulfill({ status, headers: CORS, json: status === 200 ? ACCEPTED : { success: false } });
  });
  await page.goto("/en/contact?interest=bulk");
  await fillDetails(page);
  await review(page);
  await send(page);
  await expect(page.locator('.quote-review [role="alert"]')).toBeVisible();
  await expect(page.locator(".quote-done")).toHaveCount(0);
  await expect(page.locator('[name="fullName"]')).toHaveValue("Test Buyer");
  status = 200;
  await send(page);
  await expect(page.locator(".quote-done")).toBeVisible();
  // The server recognises the retry by its id, so it is never saved twice.
  expect(sent[0]!.requestId).toBeTruthy();
  expect(sent[1]!.requestId).toBe(sent[0]!.requestId);
});

test("enquiry: a double click sends once", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/contact?interest=bulk");
  await fillDetails(page);
  await review(page);
  await page.locator(".quote-review .btn-gold").dblclick();
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(sent).toHaveLength(1);
});

test("enquiry: a field refused by the server is shown where it is", async ({ page }) => {
  await answerEnquiries(page, 422, { success: false, fields: { email: "A valid email is required" } });
  await page.goto("/en/contact?interest=bulk");
  await fillDetails(page);
  await review(page);
  await send(page);
  await expect(page.locator('[name="email"]')).toBeFocused();
  await expect(page.locator('[name="email"]')).toHaveAttribute("aria-invalid", "true");
});

test("enquiry: artwork is checked, uploaded once and named in the request", async ({ page }) => {
  const sent = await answerEnquiries(page);
  const uploads: string[] = [];
  await page.route(ARTWORK, (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    uploads.push(decodeURIComponent(route.request().headers()["x-file-name"] ?? ""));
    return route.fulfill({ status: 201, headers: CORS, json: { success: true, token: "a".repeat(32), name: "label.pdf" } });
  });
  await page.goto("/en/contact?interest=privateLabel");
  await expect(page.locator('[name="artworkFile"]')).toHaveCount(0);
  await page.goto("/en/contact?interest=privateLabel&artwork=have");
  const file = page.locator('[name="artworkFile"]');
  await file.setInputFiles({ name: "label.exe", mimeType: "application/octet-stream", buffer: Buffer.from("MZ") });
  await expect(file).toHaveAttribute("aria-invalid", "true");
  await file.setInputFiles(pdf);
  await expect(file).not.toHaveAttribute("aria-invalid", "true");
  await fillDetails(page);
  await review(page);
  await expect(page.locator(".quote-review")).toContainText("label.pdf");
  await send(page);
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(uploads).toEqual(["label.pdf"]);
  expect(sent[0]).toMatchObject({ artworkToken: "a".repeat(32), details: { artwork: "I already have artwork" } });
});

test("enquiry: the test server accepts a private label request with its artwork", async ({ page }) => {
  await page.goto("/en/contact?interest=privateLabel&artwork=have");
  await page.locator('[name="artworkFile"]').setInputFiles(pdf);
  await fillForm(page, "privateLabel");
  await page.locator('.quote-form [name="artwork"]').selectOption("I already have artwork");
  await fillDetails(page);
  await review(page);
  const answer = page.waitForResponse((r) => r.url().endsWith("/api/enquiries") && r.request().method() === "POST");
  await send(page);
  expect((await answer).status()).toBe(201);
  await expect(page.locator(".quote-ref strong")).toHaveText(/\S{6,}/);
});

test("enquiry: a choice made on another page arrives in the form", async ({ page }) => {
  await page.goto("/en/contact?interest=bulk&grade=Organic&format=Flexitank");
  await expect(page.locator('[name="organicPreference"]')).toHaveValue("Organic");
  await expect(page.locator('[name="format"]')).toHaveValue("Flexitank");
  await page.goto("/en/packaged-products/sun");
  await page.locator(".ux-hero .ux-button-primary").click();
  await expect(page.locator('[name="buyerType"][value="packaged"]')).toBeChecked();
  await expect(page.locator('[name="products"][value="ORZETA Sun"]')).toBeChecked();
  await expect(page.locator('[name="products"]:checked')).toHaveCount(1);
});

test("enquiry: a document is requested without writing a message", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/quality/documents");
  await page.locator("#export .s-docs a").first().click();
  await expect(page.locator('[name="subject"]')).toHaveValue(/Certificate of origin/);
  await fillDetails(page);
  await review(page);
  await send(page);
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(sent[0]!.interests).toEqual(["general"]);
  expect(String(sent[0]!.message)).toContain("Certificate of origin");
});

test("language: the same page comes back with its choices and the form as filled in", async ({ page }, info) => {
  await page.goto("/en/contact?interest=bulk&grade=Organic#enquiry");
  await page.locator('[name="port"]').fill("Hamburg");
  await page.locator('[name="fullName"]').fill("Test Buyer");
  if (info.project.name === "desktop") {
    await page.locator(".lang-summary").click();
    await page.locator('.lang-dropdown [hreflang="ar"]').click();
  } else {
    await page.locator(".mobile-toggle").click();
    await page.locator('#mobile-nav-overlay [hreflang="ar"]').click();
  }
  await expect(page).toHaveURL(/\/ar\/contact\?interest=bulk&grade=Organic#enquiry$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  // Next.js keeps the page left behind in the document, hidden.
  await expect(page.locator('[name="organicPreference"]:visible')).toHaveValue("Organic");
  await expect(page.locator('[name="port"]:visible')).toHaveValue("Hamburg");
  await expect(page.locator('[name="fullName"]:visible')).toHaveValue("Test Buyer");
  // And back, with what was changed in between.
  await page.locator('[name="port"]:visible').fill("Antwerp");
  await category(page, "sample");
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/contact/);
  await expect(page.locator('[name="port"]:visible')).toHaveValue("Antwerp");
});

test("documents: one library, opened on the part each menu promises", async ({ page }) => {
  await page.goto("/en/quality/documents#export");
  await expect(page.locator("#export-title")).toBeInViewport();
  for (const id of ["technical", "export"]) await expect(page.locator(`#${id} .s-docs li`).first()).toBeVisible();
  // Every file offered exists.
  for (const link of await page.locator(".s-docs a[download]").all()) {
    const res = await page.request.get((await link.getAttribute("href"))!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
  }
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

test("menu: two groups, opened by mouse or keyboard, closed by Escape", async ({ page }, info) => {
  await page.goto("/en");
  if (info.project.name === "desktop") {
    const panel = page.locator("#nav-panel-solutions");
    const groups = panel.locator("ul");
    await page.locator(".main-nav .nav-group").first().hover();
    await expect(panel).toBeVisible();
    await expect(groups.nth(0).locator("strong")).toHaveText(["Bulk Olive Oil", "ORZETA Distribution", "Private Label Manufacturing"]);
    await expect(groups.nth(1).locator("strong")).toHaveText(["OLIVED Studio", "Distribution Partnership", "Volume & Shipping Calculator"]);
    await page.mouse.move(700, 850);
    await expect(panel).toBeHidden();
    const caret = page.locator(".nav-caret").first();
    await caret.focus();
    await page.keyboard.press("Enter");
    await expect(caret).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(panel.locator("a").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(caret).toHaveAttribute("aria-expanded", "false");
    await expect(caret).toBeFocused();
  } else {
    const toggle = page.locator(".mobile-toggle");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const sections = page.locator("#mobile-nav-overlay button.mobile-nav-link");
    await expect(sections.first()).toBeFocused();
    // The solutions are open to start with; opening another subject closes them.
    await expect(sections.nth(0)).toHaveAttribute("aria-expanded", "true");
    await sections.nth(1).click();
    await expect(sections.nth(0)).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#mobile-nav-export")).toBeVisible();
    await expect(page.locator("#mobile-nav-solutions")).toBeHidden();
    // The focus stays inside the open menu.
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest("#mobile-nav-overlay")))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await toggle.click();
    await page.locator("#mobile-nav-export a", { hasText: "Export Documentation" }).click();
    await expect(page).toHaveURL(/\/en\/quality\/documents#export$/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
});

test("company: each section of the menu opens its part of the page", async ({ page }, info) => {
  await page.goto("/en/contact");
  for (const id of ["figures", "groves", "story", "request"]) {
    if (info.project.name === "phone") {
      await page.getByRole("button", { name: "Open menu" }).click();
      const section = page.locator("#mobile-nav-overlay").getByRole("button", { name: "Company" });
      if ((await section.getAttribute("aria-expanded")) === "false") await section.click();
      await page.locator(`#mobile-nav-maison a[href="/en/maison#${id}"]`).click();
    } else {
      await page.locator('.main-nav a.nav-item[href="/en/maison"]').hover();
      await page.locator(`#nav-panel-maison a[href="/en/maison#${id}"]`).click();
    }
    await expect(page).toHaveURL(new RegExp(`/en/maison#${id}$`));
    await expect.poll(async () => Math.abs((await page.locator(`#${id}:visible`).boundingBox())!.y - 100)).toBeLessThan(4);
    await page.mouse.move(700, 700);
  }
});

test("Arabic reads from right to left without sideways scrolling", async ({ page }) => {
  for (const path of ["/ar", "/ar/solutions", "/ar/bulk-olive-oil", "/ar/packaged-products", "/ar/private-label", "/ar/quality/certifications", "/ar/quality/documents", "/ar/contact?interest=privateLabel&artwork=have"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  }
});

test("home: the opening says what OLIVED sells and leads to the three actions", async ({ page }) => {
  await page.goto("/en");
  const hero = page.locator(".ux-hero-home");
  await expect(hero.locator(".ux-eyebrow")).toHaveText("Tunisian Olive Oil Producer & Exporter");
  await expect(hero.locator("h1")).toHaveText(/Old Lands\.\s+Infinite Value\.\s+Every Drop\./);
  await expect(hero.locator(".ux-actions a span")).toHaveText(["Request a Quote", "Explore Our Solutions", "Request a Sample"]);
  await expect(page.locator(".ux-statements")).toHaveCount(0);
  await hero.locator(".ux-actions a").first().click();
  await expect(page.locator("#quote .quote-types")).toBeInViewport();
});
