import { awake, choose, expect, logoFile, pickDate, test, type Page } from "./test";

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
/** The least a bulk request says: the oil and the format, or "not sure yet". */
async function fillBulk(page: Page) {
  await page.locator('[name="order-product"]').selectOption({ index: 3 });
  await page.locator('[name="order-format"]').selectOption("Not sure yet");
}
const category = (page: Page, type: string) => page.locator(`.quote-type:has([value="${type}"]):visible`).click();
const review = (page: Page) => page.locator('.quote-form [type="submit"]').click();
const send = (page: Page) => page.locator(".quote-review .btn-gold").click();
const pdf = { name: "label.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%test\n") };

/** What each category asks: [field, answer], a list of ticks, or a choice. */
const FORMS: Record<string, { fill: [string, string][]; pick?: [string, string][]; tick?: [string, string][]; expected: object }> = {
  bulk: {
    fill: [["order-quantity", "22,5"], ["destination", "Japan"], ["port", "Yokohama"], ["requiredBy", "2027-03"], ["targetSpec", "Acidity 0.3"], ["message", "First order"]],
    pick: [["order-product", "Bulk, organic EVOO"], ["order-unit", "MT"], ["order-format", "Flexitank"], ["use", "Bottling"], ["rhythm", "Annual contract"], ["incoterm", "FOB"]],
    expected: {
      volume: "22.5 MT", targetSpec: "Acidity 0.3", message: "First order",
      details: { order: "Bulk, organic EVOO · Flexitank · 22.5 MT", use: "Bottling", rhythm: "Annual contract", destination: "Japan", port: "Yokohama", incoterm: "FOB", requiredBy: "2027-03" },
    },
  },
  packaged: {
    fill: [["order-quantity", "600"], ["destination", "France"], ["requiredBy", "2027-04"]],
    pick: [["order-product", "ORZETA Sun"], ["order-unit", "pieces"], ["order-format", "Glass"], ["order-size", "750 ml"], ["businessType", "Importer"], ["rhythm", "One order"]],
    expected: { volume: "600 pieces", details: { order: "ORZETA Sun · Glass · 750 ml · 600 pieces", destination: "France", businessType: "Importer", rhythm: "One order", requiredBy: "2027-04" } },
  },
  distributor: {
    fill: [["territory", "Benelux"], ["channels", "Delicatessens"], ["experience", "Ten years"], ["outlets", "120 shops"], ["annualVolume", "2 containers"], ["companySite", "example.com"]],
    pick: [["businessType", "Wholesaler"]],
    tick: [["products", "ORZETA Grove"], ["formats", "Tin"]],
    expected: { volume: "2 containers", details: { territory: "Benelux", channels: "Delicatessens", experience: "Ten years", outlets: "120 shops", businessType: "Wholesaler", products: "ORZETA Grove", formats: "Tin", companySite: "example.com" } },
  },
  privateLabel: {
    fill: [["order-quantity", "10000"], ["brand", "Casa Verde"], ["destination", "Canada"], ["requiredBy", "2027-05"]],
    pick: [["order-product", "Private label, conventional EVOO"], ["order-format", "Glass"], ["order-size", "500 ml"], ["rhythm", "Several deliveries a year"], ["artwork", "I want a quotation before preparing artwork"]],
    expected: {
      volume: "10000 bottles",
      details: { order: "Private label, conventional EVOO · Glass · 500 ml · 10000 bottles", brand: "Casa Verde", rhythm: "Several deliveries a year", destination: "Canada", artwork: "I want a quotation before preparing artwork", requiredBy: "2027-05" },
    },
  },
  sample: {
    fill: [["order-quantity", "1"], ["destination", "Korea"], ["address", "1 Main Street, Seoul"], ["futureVolume", "1 container"]],
    pick: [["order-product", "Bulk, organic EVOO"], ["purpose", "Laboratory analysis"]],
    expected: { volume: "1 sample", details: { order: "Bulk, organic EVOO · 1 sample", address: "1 Main Street, Seoul", purpose: "Laboratory analysis", destination: "Korea", futureVolume: "1 container" } },
  },
  general: { fill: [["subject", "A visit"], ["message", "Can we visit the mill?"]], pick: [["about", "A visit or a meeting"]], expected: { message: "Can we visit the mill?", details: { about: "A visit or a meeting", subject: "A visit" } } },
};
const ALL_FIELDS = [...new Set(Object.values(FORMS).flatMap((f) => [...f.fill, ...(f.pick ?? []), ...(f.tick ?? [])].map(([name]) => name)))];

/** The visible part of a date field; its name is on a hidden one. */
const dateField = (page: Page, name: string) => page.locator(`.quote-form .date-field:has([name="${name}"]) .date-input`);

async function fillForm(page: Page, type: string) {
  const form = FORMS[type]!;
  for (const [name, value] of form.pick ?? []) await page.locator(`.quote-form [name="${name}"]`).selectOption(value);
  for (const [name, value] of form.fill) {
    if (name === "requiredBy") await pickDate(dateField(page, name), value);
    else await page.locator(`.quote-form [name="${name}"]`).fill(value);
  }
  for (const [name, value] of form.tick ?? []) await page.locator(`.quote-form [name="${name}"][value="${value}"]`).check();
}

for (const [type, form] of Object.entries(FORMS)) {
  test(`enquiry: ${type} asks its own questions, shows them again and sends them`, async ({ page }) => {
    const sent = await answerEnquiries(page);
    await page.goto(`/en/contact?interest=${type}`);
    await expect(page.locator(`[name="buyerType"][value="${type}"]`)).toBeChecked();
    await expect(page.locator(".quote-step-title strong")).toHaveText((await page.locator(".quote-type.is-on strong").textContent())!);
    const asked = [...form.fill, ...(form.pick ?? []), ...(form.tick ?? [])].map(([name]) => name);
    const chosen = form.pick?.find(([name]) => name === "order-product");
    if (chosen) await page.locator('[name="order-product"]').selectOption(chosen[1]);
    for (const name of ALL_FIELDS) {
      const count = name === "requiredBy" ? dateField(page, name) : page.locator(`.quote-form [name="${name}"]`);
      if (asked.includes(name)) await expect(count.first()).toBeVisible();
      else if (name !== "message") await expect(count).toHaveCount(0);
    }
    await fillForm(page, type);
    await fillDetails(page);
    await review(page);
    // Nothing leaves before the buyer has read the summary.
    const summary = page.locator(".quote-review");
    await expect(summary).toBeFocused();
    for (const [, value] of form.fill) if (!/^\d{4}-\d{2}$|^\d+(,\d)?$/.test(value)) await expect(summary).toContainText(value);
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
  await fillForm(page, "packaged");
  await fillDetails(page);
  await review(page);
  await send(page);
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(sent[0]!.details).toEqual((FORMS.packaged!.expected as { details: object }).details);
  expect(sent[0]!.format).toBeUndefined();
});

test("enquiry: the summary leads back to the answers", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/contact?interest=packaged");
  await fillForm(page, "packaged");
  await fillDetails(page);
  await review(page);
  await page.locator(".quote-review .btn-outline-light").click();
  await expect(page.locator('[name="order-quantity"]')).toHaveValue("600");
  await page.locator('[name="order-quantity"]').fill("900");
  await review(page);
  await send(page);
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(sent).toHaveLength(1);
  expect(sent[0]!.volume).toBe("900 pieces");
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
  await fillBulk(page);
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

test("enquiry: what is typed before the page's code arrives is kept", async ({ page }) => {
  let arrive = () => {};
  const code = new Promise<void>((resolve) => (arrive = resolve));
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await code;
    await route.continue();
  });
  await page.goto("/en/contact?interest=bulk", { waitUntil: "commit" });
  await fillDetails(page);
  arrive();
  await page.waitForLoadState("networkidle");
  await fillBulk(page);
  for (const [name, value] of [["fullName", "Test Buyer"], ["company", "Test Company"], ["email", "buyer@example.com"], ["country", "Germany"]] as const) {
    await expect(page.locator(`[name="${name}"]`)).toHaveValue(value);
  }
  await review(page);
  await expect(page.locator(".quote-review .btn-gold")).toBeVisible();
});

test("enquiry: a double click sends once", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/contact?interest=bulk");
  await fillBulk(page);
  await fillDetails(page);
  await review(page);
  await page.locator(".quote-review .btn-gold").dblclick();
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(sent).toHaveLength(1);
});

test("enquiry: a field refused by the server is shown where it is", async ({ page }) => {
  await answerEnquiries(page, 422, { success: false, fields: { email: "A valid email is required" } });
  await page.goto("/en/contact?interest=bulk");
  await fillBulk(page);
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
  await page.locator('[name="order-product"]').selectOption({ index: 1 });
  await page.locator('[name="order-format"]').selectOption("Not sure yet");
  await page.locator('[name="order-size"]').selectOption("Not sure yet");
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
  await expect(page.locator(".quote-copy")).toBeVisible();
});

test("enquiry: the test server accepts an ORZETA order of two lines", async ({ page }) => {
  await page.goto("/en/contact?interest=packaged&product=ORZETA+Sun");
  await fillForm(page, "packaged");
  await page.locator(".order-add").click();
  await page.locator('[name="order-size"]').last().selectOption("1 L");
  await fillDetails(page);
  await review(page);
  const answer = page.waitForResponse((r) => r.url().endsWith("/api/enquiries") && r.request().method() === "POST");
  await send(page);
  expect((await answer).status()).toBe(201);
});

test("enquiry: a choice made on another page arrives in the form", async ({ page }) => {
  await page.goto("/en/contact?interest=bulk&grade=Organic&format=Flexitank");
  await expect(page.locator('[name="order-product"]')).toHaveValue("Bulk, organic EVOO");
  await expect(page.locator('[name="order-format"]')).toHaveValue("Flexitank");
  await page.goto("/en/contact?interest=sample&product=Bulk%2C+organic+EVOO");
  await expect(page.locator('[name="order-product"]')).toHaveValue("Bulk, organic EVOO");
  await page.goto("/en/packaged-products/sun");
  await page.locator(".ux-hero .ux-button-primary").click();
  await expect(page.locator('[name="buyerType"][value="packaged"]')).toBeChecked();
  await expect(page.locator('[name="order-product"]')).toHaveValue("ORZETA Sun");
  await page.goto("/en/packaged-products/tins");
  await page.locator(".ux-hero .ux-button-primary, .ux-hero a[href*='interest=packaged']").first().click();
  await expect(page.locator('[name="order-format"]')).toHaveValue("Tin");
});

test("enquiry: an ORZETA order names each product, format, size and quantity", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/packaged-products");
  const line = (n: number) => page.locator(".order-line").nth(n);
  const choose = async (n: number, product: string, format: string, size: string, quantity: string, unit: string) => {
    await line(n).locator('[name="order-product"]').selectOption(product);
    await line(n).locator('[name="order-format"]').selectOption(format);
    await line(n).locator('[name="order-size"]').selectOption(size);
    await line(n).locator('[name="order-quantity"]').fill(quantity);
    await line(n).locator('[name="order-unit"]').selectOption(unit);
  };
  // An order that does not say what it is for is not sent: the first missing choice is shown.
  await fillDetails(page);
  await review(page);
  await expect(page.locator(".order [role=alert]")).toBeVisible();
  await expect(line(0).locator('[name="order-product"]')).toBeFocused();

  await choose(0, "ORZETA Sun", "Glass", "750 ml", "1,200", "pieces");
  await expect(line(0).locator('[name="order-quantity"]')).toHaveValue("1200");
  // Each format offers its own sizes, and a size it does not have is asked again.
  await expect(line(0).locator('[name="order-size"] option')).toHaveText(["Select an option", "250 ml", "500 ml", "750 ml", "1 L", "Not sure yet"]);
  await line(0).locator('[name="order-format"]').selectOption("PET");
  await expect(line(0).locator('[name="order-size"]')).toHaveValue("");
  await expect(line(0).locator('[name="order-size"] option')).toHaveText(["Select an option", "1 L", "3 L", "5 L", "Not sure yet"]);
  await choose(0, "ORZETA Sun", "Glass", "750 ml", "1200", "pieces");

  // The next line keeps the product and the format: only the size is left to choose.
  await page.locator(".order-add").click();
  await expect(line(1).locator('[name="order-product"]')).toBeFocused();
  await expect(line(1).locator('[name="order-format"]')).toHaveValue("Glass");
  await expect(line(1).locator('[name="order-size"]')).toHaveValue("");
  await choose(1, "ORZETA Organic", "Tin", "5 L", "2", "pallets");
  await page.locator(".order-add").click();
  await choose(2, "ORZETA Grove", "PET", "Not sure yet", "300", "pieces");
  await page.locator(".order-add").click();
  await line(3).locator(".order-remove").click();
  await expect(page.locator(".order-line")).toHaveCount(3);
  await expect(page.locator(".order-total")).toHaveText("Total: 1,500 pieces + 2 pallets");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

  await review(page);
  const summary = page.locator(".quote-review");
  await expect(summary).toContainText("1. ORZETA Sun Signature · Glass · 750 ml · 1,200 pieces");
  await expect(summary).toContainText("2. ORZETA Organic Signature · Tin · 5 L · 2 pallets");
  await send(page);
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(sent[0]).toMatchObject({
    volume: "1500 pieces + 2 pallets",
    details: { order: "ORZETA Sun · Glass · 750 ml · 1200 pieces; ORZETA Organic · Tin · 5 L · 2 pallets; ORZETA Grove · PET · Not sure yet · 300 pieces" },
  });
});

test("enquiry: a document is requested without writing a message", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/quality/documents");
  // The items rise into place when they are reached: a tap in that moment can miss the link, and is made again.
  await expect(async () => {
    await page.locator("#export .co-paper a.co-ask").first().click({ timeout: 3000 });
    await page.waitForURL(/contact/, { timeout: 3000 });
  }).toPass();
  await expect(page.locator(".req-card")).toContainText("Certificate of origin");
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
  await expect(page.locator('[name="order-product"]:visible')).toHaveValue("Bulk, organic EVOO");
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
  for (const id of ["technical", "export"]) await expect(page.locator(`#${id} .co-paper li`).first()).toBeVisible();
  // Documents are sent on request: none is offered as a file.
  await expect(page.locator(".co-paper a[download]")).toHaveCount(0);
  await expect(page.locator('#technical .co-paper a[href*="topic="]').first()).toBeVisible();
  expect((await page.request.get("/downloads/spec-sheets/en-extra-virgin.pdf")).status()).toBe(404);
});

test("enquiry: a format picked in the bulk table fills the form below it", async ({ page }) => {
  await page.goto("/en/bulk-olive-oil");
  await page.locator("#formats a.co-ask").nth(3).click();
  await expect(page.locator('[name="order-format"]')).toHaveValue("Flexitank");
  // Another format later: the last line changes, what was chosen before stays.
  await page.locator('[name="order-product"]').selectOption("Bulk, organic EVOO");
  await page.locator('[name="order-quantity"]').fill("1,200");
  await expect(page.locator(".order-total")).toHaveText("Total: 1,200 Tonnes (MT)");
  await page.locator(".order-add").click();
  await expect(page.locator('[name="order-product"]').last()).toHaveValue("Bulk, organic EVOO");
  await page.locator("#formats a.co-ask").nth(2).click();
  await expect(page.locator('[name="order-format"]').first()).toHaveValue("Flexitank");
  await expect(page.locator('[name="order-format"]').last()).toHaveValue("IBC 1000L");
});

test("enquiry: samples of different products, each with what it needs", async ({ page }) => {
  await page.goto("/en/contact?interest=sample");
  await page.locator('[name="order-product"]').selectOption("Bulk, organic EVOO");
  await expect(page.locator('[name="order-format"]')).toHaveCount(0);
  await page.locator('[name="order-quantity"]').fill("1");
  await page.locator(".order-add").click();
  await page.locator('[name="order-product"]').last().selectOption("ORZETA Sun");
  await page.locator('[name="order-format"]').selectOption("Glass");
  await fillDetails(page);
  // The size is still missing.
  await review(page);
  await expect(page.locator('[name="order-size"]')).toBeFocused();
  await page.locator('[name="order-size"]').selectOption("750 ml");
  await page.locator('[name="order-quantity"]').last().fill("2");
  await review(page);
  const answer = page.waitForResponse((r) => r.url().endsWith("/api/enquiries") && r.request().method() === "POST");
  await send(page);
  expect((await answer).status()).toBe(201);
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
      if (/^\/(fr|de|es|it|pt|nl|ar|tr|ru|ja|ko|zh-Hant|zh-Hans)(\/|$)/.test(clean) || seen.has(clean)) continue;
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
    const panel = page.locator("#nav-panel-label");
    const groups = panel.locator("ul");
    await page.locator(".main-nav .nav-group").nth(4).hover();
    await expect(panel).toBeVisible();
    await expect(groups.nth(0).locator("strong")).toHaveText(["How it works", "Bottles & packaging", "Organic private label", "Label rules by country"]);
    await expect(groups.nth(1).locator("strong")).toHaveText(["OLIVED Studio", "Your logo on our bottle", "Olive oil label checker", "White label or private label?", "Shop price calculator", "Bottle in Tunisia or at home?", "EU packaging rules", "Send a tender"]);
    await page.mouse.move(700, 850);
    await expect(panel).toBeHidden();
    const caret = page.locator(".nav-caret").nth(4);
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
    // The company is open to start with; opening another subject closes them.
    await expect(sections.nth(0)).toHaveAttribute("aria-expanded", "true");
    await sections.nth(1).click();
    await expect(sections.nth(0)).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#mobile-nav-quality")).toBeVisible();
    await expect(page.locator("#mobile-nav-maison")).toBeHidden();
    // The focus stays inside the open menu.
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest("#mobile-nav-overlay")))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await toggle.click();
    await page.locator('#mobile-nav-quality a[href="/en/quality/traceability"]').click();
    await expect(page).toHaveURL(/\/en\/quality\/traceability$/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
});

test("company: each section of the menu opens its part of the page", async ({ page }, info) => {
  await page.goto("/en/contact");
  for (const id of ["figures", "groves", "story", "request"]) {
    if (info.project.name !== "desktop") {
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
  for (const path of ["/ar", "/ar/solutions", "/ar/bulk-olive-oil", "/ar/packaged-products", "/ar/private-label", "/ar/quality/certifications", "/ar/quality/documents", "/ar/newsletter", "/ar/market-prices", "/ar/bulk-olive-oil/purchase-specification", "/ar/solutions/compare-offers", "/ar/price-alert", "/ar/price-box", "/ar/cookies", "/ar/book-a-call", "/ar/company-presentation", "/ar/contact?interest=privateLabel&artwork=have"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  }
});

test("home: the opening says what OLIVED sells and leads to the three solutions", async ({ page, isMobile }) => {
  await page.goto("/en");
  const hero = page.locator(".ux-hero-home");
  await expect(hero.locator("h1")).toHaveText(/^Rooted in the timeless heritage of TUNISIA and driven by excellence,\s+we bring the world .* in every drop\.$/);
  await expect(hero.locator(".co-commitment em")).toHaveText("Our mission");
  await expect(hero.locator(".co-commitment")).toHaveText([/^Our mission is to elevate .* distinction\.$/, /^Through a profound .* far beyond borders\.$/]);
  await expect(hero.locator(".co-offers a")).toHaveCount(3);
  await expect(hero.locator(".co-offers .line-icon")).toHaveCount(3);
  await expect(hero.locator(".co-offers small")).toHaveText([/^For importers/, /^For distributors/, /^For supermarkets/]);
  // Each section explains itself: what each solution includes, and the way from the grove to the ship.
  await expect(page.locator("#solutions .ux-lead")).toContainText("private label");
  await expect(page.locator("#solutions .ux-ticks li")).toHaveCount(9);
  await expect(page.locator("#grove .s-steps li")).toHaveCount(5);
  await expect(hero.locator(".ux-figures .line-icon")).toHaveCount(4);
  await expect(hero.locator(".co-hero-foot .ux-button")).toHaveCount(2);
  await expect(hero.locator(".co-hero-foot .ux-button").first()).toHaveAttribute("href", "#quote");
  await expect(hero.locator(".co-hero-foot .ux-button").last()).toHaveAttribute("href", /\/en\/contact\?interest=sample/);
  await expect(page.locator(".ux-statements")).toHaveCount(0);
  // On phones the three links are hidden so the opening fits the screen; they are in the menu.
  if (isMobile) return;
  // The film goes from edge to edge: the menu above it, the three solutions below it, all on the first screen.
  const film = (await hero.locator(".co-hero-film").boundingBox())!;
  const offers = (await hero.locator(".co-offers").boundingBox())!;
  expect(film.x).toBe(0);
  expect(film.y).toBeGreaterThan(80);
  expect(offers.y).toBeGreaterThanOrEqual(film.y + film.height - 1);
  expect(offers.y + offers.height).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
  await hero.locator(".co-offers a").first().click();
  await expect(page).toHaveURL(/\/en\/bulk-olive-oil$/);
});

test("home: seven sections only; every tool and guide is listed on the solutions page, one click from the footer", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator(".ux-home > *")).toHaveCount(7);
  // The limits of the grade, the export facts, the Studio and the four steps of a purchase.
  await expect(page.locator(".home-limits dd strong")).toHaveText([/≤ 0\.80 ?%/, /≤ 20/, /≤ 2\.50/, /≤ 0\.22/, /^0$/]);
  // The map: small numbers, and points that colour their region and show its countries.
  await expect(page.locator(".world-home")).toHaveText("Tunisia");
  const gulf = page.getByRole("button", { name: "Gulf", exact: true });
  await gulf.click();
  await expect(gulf).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".world-port[aria-pressed='true']")).toHaveCount(1);
  await expect(page.locator('.world-land.is-active')).toHaveAttribute("href", /#gulf$/);
  await expect(page.locator(".world-countries").getByRole("link", { name: "Kuwait" })).toBeVisible();
  await expect(page.locator(".world-countries").getByRole("link", { name: "Germany" })).toBeHidden();
  // South America and Africa have a point too, and any dot names its country and the state.
  await page.getByRole("button", { name: "Africa", exact: true }).click();
  await expect(page.locator(".world-land.is-active")).toHaveAttribute("href", /#africa$/);
  await expect(async () => {
    const box = (await page.locator(".world").boundingBox())!;
    // Mato Grosso: 56 degrees west, 13 south.
    await page.locator(".world").click({ position: { x: (box.width * 114) / 350, y: (box.height * 108) / 159.6 }, timeout: 2_000 });
    await expect(page.locator(".world-name.is-pick")).toHaveText("BrazilMato Grosso", { timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await expect(page.locator(".world-port[aria-pressed='true']")).toHaveCount(0);
  // The next country takes another colour.
  const colour = () => page.locator(".world-picked path").first().evaluate((path) => getComputedStyle(path).stroke);
  const brazil = await colour();
  const area = (await page.locator(".world").boundingBox())!;
  await page.locator(".world").click({ position: { x: (area.width * 237) / 350, y: (area.height * 35) / 159.6 } });
  await expect(page.locator(".world-name.is-pick strong")).toHaveText("Kazakhstan");
  expect(await colour()).not.toBe(brazil);
  await page.locator(".world").click({ position: { x: (area.width * 114) / 350, y: (area.height * 108) / 159.6 } });
  await expect(page.locator(".world-countries .is-active").getByRole("link", { name: "Global Export" })).toHaveAttribute("href", "/en/global-export/brazil");
  // The field finds a country by any of its names; a click, or Enter, colours it on the map.
  const field = page.locator(".world-find input");
  await field.click();
  await field.fill("jap");
  await page.locator(".world-find").getByRole("option", { name: "Japan" }).click();
  await expect(page.locator(".world-name.is-pick strong")).toHaveText("Japan");
  await expect(field).toHaveValue("Japan");
  await expect(page.locator(".world-find [role=listbox]")).toHaveCount(0);
  await expect(page.locator(".world-countries .is-active").getByRole("link", { name: "Global Export" })).toHaveAttribute("href", "/en/global-export/japan");
  const japan = await colour();
  await field.click();
  await field.fill("uae");
  await field.press("Enter");
  await expect(page.locator(".world-name.is-pick strong")).toHaveText("United Arab Emirates");
  expect(await colour()).not.toBe(japan);
  await field.click();
  await field.fill("zzz");
  await expect(page.locator(".world-find [role=status]")).toContainText("No country with this name");
  await field.press("Escape");
  // A little after a click the map goes on by itself, the mouse still on it, in other colours than the one pressed.
  await page.locator(".world").click({ position: { x: (area.width * 237) / 350, y: (area.height * 35) / 159.6 } });
  const name = page.locator(".world-name.is-pick strong");
  await expect(name).toHaveText("Kazakhstan");
  const pressed = await colour();
  await expect(name).not.toHaveText("Kazakhstan", { timeout: 10_000 });
  expect(await colour()).not.toBe(pressed);
  await page.locator(".world-cards").scrollIntoViewIfNeeded();
  await expect(page.locator(".world-cards dd strong")).toHaveText(["40+", "7", "6", "25"]);
  // The section speaks of private label, and its first button opens that page.
  await expect(page.locator("#studio .ux-actions a").first()).toHaveAttribute("href", "/en/private-label");
  await expect(page.locator("#studio .ux-feature-copy")).not.toContainText("OLIVED Studio");
  // The label demo: the 3D bottle arrives with the section, and the name, the colour and the pack change it.
  const demo = page.locator("#studio .demo");
  await demo.scrollIntoViewIfNeeded();
  await expect(demo.locator(".demo-stage.is-ready .studio-model-canvas canvas")).toBeVisible({ timeout: 20_000 });
  const flat = () => demo.locator(".demo-flat").evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  const before = await flat();
  await demo.getByLabel("Brand name").fill("Casa Verde");
  await expect.poll(flat).not.toBe(before);
  const named = await flat();
  await choose(demo.getByRole("radio", { name: "Black" }));
  await expect.poll(flat).not.toBe(named);
  const model = page.waitForRequest(/tin-1l\.glb/);
  await choose(demo.getByRole("radio", { name: "Tin · 1 L" }));
  await model;
  await expect(page.locator(".home-buy li")).toHaveCount(4);
  await expect(page.locator(".proof-line li")).toHaveCount(10);
  await expect(page.locator('.ux-home a[href*="calculator"], .ux-home a[href*="planner"], .ux-home a[href*="/guides"]')).toHaveCount(0);
  // The footer is the menu again: the same main pages, in the same order, with the same pages inside.
  const footer = page.locator(".site-footer");
  await expect(footer.locator(".footer-col-title")).toHaveText(["Company", "Quality", "Bulk Olive Oil", "Our Brands", "Private Label", "Contact"]);
  for (const path of ["quality/traceability", "bulk-olive-oil/how-to-buy", "packaged-products/tins", "private-label/packaging", "global-export"]) {
    await expect(footer.locator(`a[href="/en/${path}"]`)).toHaveCount(1);
  }
  expect(await footer.locator(".footer-links a").count()).toBeLessThan(30);
  await page.locator(".site-footer").getByRole("link", { name: "Tools & Services" }).click();
  await expect(page).toHaveURL(/\/en\/solutions#tools$/);
  const tools = page.locator("#tools .tool-list");
  await expect(tools.locator("h3")).toHaveCount(5);
  await expect(tools).toBeInViewport();
  for (const path of ["bulk-olive-oil/calculator", "solutions/packaging-finder", "global-export/import-to-canada", "trade-fairs", "newsletter", "glossary"]) {
    await expect(tools.locator(`a[href="/en/${path}"]`)).toHaveCount(1);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("each page has its own request form, and its buttons open it", async ({ page }) => {
  for (const path of ["/en/packaged-products", "/en/private-label"]) {
    await page.goto(path);
    await page.locator(".ux-hero a[href='#quote']:visible").first().click();
    await expect(page).toHaveURL(new RegExp(`${path}#quote$`));
    await expect(page.locator("#quote .quote-only:visible")).toBeVisible();
  }
  await page.goto("/en/quality");
  await page.locator(".co-seals-note a:visible").click();
  await expect(page).toHaveURL(/\/en\/quality#request$/);
  await expect(page.locator('#request [name="subject"]')).toHaveValue(/Certification dossier/);
});

test("export: each country has its own page, reached from the export page", async ({ page }) => {
  await page.goto("/en/global-export");
  await expect(page.locator(".ux-countries li")).toHaveCount(25);
  await page.locator(".ux-countries a", { hasText: "Germany" }).click();
  await expect(page).toHaveURL(/\/en\/global-export\/germany$/);
  // The page left behind stays hidden in the document, so only the visible title counts.
  await expect(page.locator("h1:visible")).toHaveText("Tunisian olive oil for Germany");
  await expect(page.locator("#label")).toContainText("Regulation (EU) 2022/2104");
  await expect(page.locator('#label a[href="/en/private-label/markets/de"]')).toBeVisible();
  // Import notes, with the official page they were checked against.
  await expect(page.locator("#import")).toContainText("56,700 tonnes");
  await expect(page.locator('#import a[href^="https://eur-lex.europa.eu/"]')).toBeVisible();
  await page.goto("/en/global-export/united-states");
  await expect(page.locator("h1")).toHaveText("Tunisian olive oil for the United States");
  await expect(page.locator("#import")).toContainText("NOP Import Certificate");
  await page.goto("/en/global-export/saudi-arabia");
  await expect(page.locator("#import")).toContainText("SFDA");
  await page.goto("/fr/global-export/japan");
  await expect(page.locator("h1")).toHaveText("Huile d'olive tunisienne — Japon");
  // An unknown country: the not-found page, kept out of search engines (its first answer may stream as 200).
  await page.goto(`/en/global-export/atlantis-${Date.now()}`);
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
});

test("harvest report: the email is sent only with the buyer's consent", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/harvest-report");
  await expect(page.locator("#get")).toContainText("is being prepared");
  await fillDetails(page);
  await page.locator('.ux-lead [type="submit"]').click();
  await expect(page.locator('[name="consent"]')).toHaveAttribute("aria-invalid", "true");
  expect(sent).toHaveLength(0);
  await page.locator('[name="consent"]').check();
  await page.locator('.ux-lead [type="submit"]').click();
  await expect(page.locator(".ux-sample-done")).toBeVisible();
  expect(sent[0]).toMatchObject({ source: "harvest", interests: ["harvestReport"], details: { consent: "Yes, agreed on the website form" } });
});

test("trade fairs: a meeting is booked at the chosen fair", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/trade-fairs");
  await expect(page.locator(".ux-fairs li")).toHaveCount(3);
  await fillDetails(page);
  await page.locator('.ux-lead [type="submit"]').click();
  await expect(page.locator('[name="fair"]')).toHaveAttribute("aria-invalid", "true");
  await page.locator('[name="fair"]').selectOption("Gulfood (Dubai)");
  await page.locator('[name="meetingDay"]').fill("Second day, morning");
  await page.locator('.ux-lead [type="submit"]').click();
  await expect(page.locator(".ux-sample-done")).toBeVisible();
  expect(sent[0]).toMatchObject({ source: "fair", interests: ["meeting"], details: { fair: "Gulfood (Dubai)", meetingDay: "Second day, morning" } });
});

test("newsletter: the test server accepts a subscription", async ({ page }) => {
  await page.goto("/en/newsletter");
  await fillDetails(page);
  await page.locator('[name="consent"]').check();
  const answer = page.waitForResponse((r) => r.url().endsWith("/api/enquiries") && r.request().method() === "POST");
  await page.locator('.ux-lead [type="submit"]').click();
  expect((await answer).status()).toBe(201);
  await expect(page.locator(".ux-sample-done")).toBeVisible();
});

test("sample box: the buyer picks the oils, and the team receives them by name", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/sample-box");
  await fillDetails(page);
  await page.locator('.ux-lead [type="submit"]').click();
  await expect(page.locator(".ux-box-oils .ux-sample-error")).toHaveText("Choose at least one oil");
  expect(sent).toHaveLength(0);
  await page.locator('[name="oil"][value="Bulk, organic EVOO"]').check();
  await page.locator('[name="oil"][value="ORZETA Sun"]').check();
  await page.locator('[name="purpose"]').fill("Retail shelf");
  await page.locator('.ux-lead [type="submit"]').click();
  await expect(page.locator(".ux-sample-done")).toBeVisible();
  expect(sent[0]).toMatchObject({
    source: "contact",
    interests: ["sample"],
    details: { products: "Sample box: Bulk, organic EVOO; ORZETA Sun", purpose: "Retail shelf", destination: "Germany" },
  });
});

test("sample box: the test server accepts the request", async ({ page }) => {
  await page.goto("/en/sample-box");
  await expect(page.locator("#taste li")).toHaveCount(4);
  await page.locator('[name="oil"]').first().check();
  await fillDetails(page);
  const answer = page.waitForResponse((r) => r.url().endsWith("/api/enquiries") && r.request().method() === "POST");
  await page.locator('.ux-lead [type="submit"]').click();
  expect((await answer).status()).toBe(201);
});

test("guides: five guides, each with its answers, its data and an article for search engines", async ({ page }) => {
  await page.goto("/en/guides");
  await expect(page.locator("#list li")).toHaveCount(10);
  await expect(page.locator('#tools a[href="/en/quality/grade-checker"]')).toBeVisible();
  await page.goto("/en/guides/olive-oil-analysis");
  await expect(page.locator("h1")).toHaveText("How to read an olive oil analysis");
  await expect(page.locator("#answers li")).toHaveCount(3);
  await expect(page.locator("#data table")).toBeVisible();
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join("")).toContain('"@type":"Article"');
  await expect(page.locator("#tips li")).toHaveCount(3);
  await page.goto("/de/guides/bulk-formats");
  await expect(page.locator("#data table tbody tr")).toHaveCount(6);
  await page.goto("/en/guides/import-documents");
  await expect(page.locator("#tips li")).toHaveCount(6);
});

test("buyers: seven kinds of buyer, hotels and cosmetics makers included", async ({ page }) => {
  await page.goto("/en/solutions");
  await expect(page.locator("#buyers h2").first()).toHaveText("One mill, seven kinds of buyer");
  await expect(page.locator('#buyers a[href="/en/buyers/hotels"]')).toBeVisible();
  await page.goto("/en/buyers/cosmetics");
  await expect(page.locator("h1")).toHaveText("Olive oil for cosmetics and soap makers");
  await expect(page.locator("#faq")).toContainText("Olea Europaea (Olive) Fruit Oil");
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join("")).toContain('"@type":"FAQPage"');
});

test("grade checker: the values of an analysis give the IOC grade", async ({ page }) => {
  await page.goto("/en/quality/grade-checker");
  await expect(page.locator(".grade-verdict")).toHaveCount(0);
  await page.locator('[name="acidity"]').fill("0.3");
  await page.locator('[name="peroxide"]').fill("8");
  await page.locator('[name="k268"]').fill("0.15");
  await expect(page.locator(".grade-verdict strong")).toHaveText("Extra virgin olive oil");
  await expect(page.locator('.grade-ladder [data-active="true"]')).toHaveAttribute("data-grade", "extraVirgin");
  await expect(page.locator(".grade-table tbody tr")).toHaveCount(3);
  await page.locator('[name="acidity"]').fill("1.5");
  await expect(page.locator(".grade-verdict strong")).toHaveText("Virgin olive oil");
  await page.locator('[name="acidity"]').fill("4");
  await expect(page.locator(".grade-verdict strong")).toHaveText("Lampante olive oil");
  await page.getByRole("button", { name: "Clear the values" }).click();
  await expect(page.locator(".grade-verdict")).toHaveCount(0);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join("")).toContain('"@type":"WebApplication"');
});

test("glossary and the customs guides: terms, HS codes and Incoterms", async ({ page }) => {
  await page.goto("/en/glossary");
  await expect(page.locator("#terms dt")).toHaveCount(17);
  await page.locator('.gloss-az a[href="#letter-K"]').click();
  await expect(page).toHaveURL(/#letter-K$/);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join("")).toContain('"@type":"DefinedTermSet"');
  await page.goto("/en/guides/olive-oil-hs-codes");
  await expect(page.locator("#data .s-table tbody tr")).toHaveCount(6);
  await expect(page.locator("#data .s-table tbody tr").first()).toContainText("1509.20");
  await expect(page.locator(".hs-anatomy li")).toHaveCount(4);
  await page.goto("/fr/guides/incoterms-for-olive-oil");
  await expect(page.locator("#data .s-table tbody tr")).toHaveCount(9);
  await expect(page.locator(".inc-matrix tbody tr")).toHaveCount(9);
  await expect(page.locator('.inc-matrix tbody tr:last-child [data-seller="true"]')).toHaveCount(3);
  await expect(page.locator("h1")).toHaveText("Incoterms pour l'huile d'olive : FOB, CIF, DAP et les autres");
});

test("container planner: 750 ml glass on EUR pallets in a 20 foot container", async ({ page }) => {
  await page.goto("/en/bulk-olive-oil/container-planner");
  const results = page.locator(".tool-plan .calc-result strong");
  await expect(results.nth(0)).toHaveText("11");
  // 10 cartons of 12 per layer, 5 layers under 1.8 m: 600 bottles per pallet.
  await expect(results.nth(1)).toHaveText("6,600");
  await expect(page.locator('.tool-floor-cell[data-level="1"]')).toHaveCount(11);
  const sizes = page.locator(".tool-dims");
  await expect(sizes).toContainText("5.90 × 2.35 × 2.39 m");
  await expect(sizes).toContainText("31.8 × 24.0 × 31.3 cm");
  await expect(page.locator(".tool-3d-facts")).toContainText("5 layers of 10 cartons: 50 cartons and 600 bottles or tins per pallet");
  await expect(page.locator(".tool-3d-stage canvas")).toHaveCount(1);
  await page.locator(".tool-3d .tool-choice", { hasText: "One carton" }).click();
  await expect(page.locator('.tool-dims > div[data-on="true"] dd')).toHaveText("31.8 × 24.0 × 31.3 cm");
  await page.getByLabel("Layers of cartons").selectOption("3");
  await expect(results.nth(1)).toHaveText("3,960");
  await page.getByLabel("Layers of cartons").selectOption("0");
  await page.locator(".tool-choice", { hasText: "Two levels" }).click();
  await expect(results.nth(0)).toHaveText("22");
  await expect(results.nth(1)).toHaveText("7,920");
  await expect(page.locator('.tool-floor-cell[data-level="2"]')).toHaveCount(11);
  await page.locator(".tool-choice", { hasText: "Flexitank" }).click();
  await expect(page.locator(".tool-floor-tank")).toHaveCount(1);
  await page.locator(".tool-choice", { hasText: "40′ HC" }).click();
  await expect(page.locator(".tool-plan .tool-warn")).toBeVisible();
  await expect(page.locator("#containers .tool-boxes li")).toHaveCount(3);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join("")).toContain('"@type":"WebApplication"');
});

test("label checker: ticking an item counts it, a new country starts again", async ({ page }) => {
  await page.goto("/en/private-label/label-checker");
  const country = page.locator('.tool-label [role="combobox"]');
  const options = page.locator('.tool-label [role="option"]');
  // Every country is in the list; typing shortens it, and short names and English names work too.
  await expect(async () => {
    await country.blur();
    await country.click();
    expect(await options.count()).toBeGreaterThan(90);
  }).toPass();
  const pick = async (word: string, name: string) => {
    await country.blur();
    await country.click();
    await country.fill(word);
    await expect(options.first()).toHaveText(name);
    await country.press("Enter");
    await expect(country).toHaveValue(name);
  };
  await country.fill("zzz");
  await expect(page.locator('.tool-label [role="status"]')).toBeVisible();
  await pick("usa", "United States");
  const boxes = page.locator('.tool-checklist input[type="checkbox"]');
  const total = await boxes.count();
  expect(total).toBeGreaterThan(3);
  await boxes.nth(0).check();
  await expect(page.locator(".tool-progress")).toContainText(`1 of ${total}`);
  await pick("ukr", "Ukraine");
  await pick("uk", "United Kingdom");
  await expect(page.locator(".tool-progress")).toContainText("0 of");
  await expect(page.locator(".calc-foot .ux-button-primary")).toHaveAttribute("href", "/studio");
  // A country without a Studio template: its own items, its source, and a quote instead of the Studio.
  await pick("india", "India");
  await expect(page.locator(".tool-checklist")).toContainText("green vegetarian symbol");
  await expect(page.locator(".tool-facts a")).toHaveAttribute("href", /^https:/);
  await expect(page.locator(".calc-foot .ux-button-primary")).toHaveAttribute("href", "/en/contact");
});

test("packaging finder, order planner and duty finder answer the buyer", async ({ page }) => {
  await page.goto("/en/solutions/packaging-finder");
  await expect(page.locator(".tool-result .calc-hint")).toBeVisible();
  await choose(page.locator('.tool-finder input[value="cosmetics"]'));
  await choose(page.locator('.tool-finder input[value="none"]'));
  await choose(page.locator('.tool-finder input[value="medium"]'));
  await expect(page.locator(".tool-result")).toContainText("Bulk oil for your formulas");

  await page.goto("/en/solutions/order-planner");
  await expect(page.locator(".tool-timeline li")).toHaveCount(6);
  await expect(page.locator('.tool-timeline li[data-step="artwork"]')).toHaveCount(0);
  await choose(page.locator('.tool-order input[value="privateLabel"]'));
  await expect(page.locator('.tool-timeline li[data-step="artwork"]')).toHaveCount(1);
  await expect(page.locator("#season li")).toHaveCount(12);

  await page.goto("/en/global-export/import-duties");
  await page.locator(".tool-duty select").selectOption("US");
  await expect(page.locator('.tool-links a[href*="hts.usitc.gov"]')).toBeVisible();
  await expect(page.locator(".tool-code strong")).toHaveText("1509.20");
});

test("certificate reader, Tunisia figures, compare guides and the questions hub", async ({ page }) => {
  await page.goto("/en/quality/certificate-of-analysis");
  await expect(page.locator(".cert-panel .cert-limit")).toContainText("0.80");
  await page.locator(".cert-table button", { hasText: "Waxes" }).click();
  await expect(page.locator(".cert-panel h3")).toHaveText("Waxes");
  await expect(page.locator(".cert-panel .cert-limit")).toContainText("150");
  await page.locator(".cert-verdict button").click();
  await expect(page.locator(".cert-panel")).toContainText("Check it yourself");

  await page.goto("/en/tunisian-olive-oil");
  await expect(page.locator(".tn-chart li")).toHaveCount(3);
  const tn = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(tn.join("")).toContain('"@type":"Dataset"');

  await page.goto("/en/guides/olive-oil-grades-compared");
  await expect(page.locator("figure.cmp tbody tr")).toHaveCount(7);
  await page.goto("/ar/guides/chemlali-chetoui-picual");
  await expect(page.locator("figure.cmp thead th")).toHaveCount(4);

  await page.goto("/en/questions");
  await expect(page.locator(".qa-list dt")).toHaveCount(24);
  const qa = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(qa.join("")).toContain('"@type":"FAQPage"');
  await page.goto("/en/private-label/logo-preview");
  await expect(page.locator('.logo-tool input[type="file"]')).toHaveCount(1);
});

test("site search finds the buyer tools, the answers and the glossary words", async ({ page }) => {
  const search = async (path: string, words: string) => {
    await page.goto(path);
    await page.locator(".search-toggle").first().click();
    await page.locator('.site-search input[role="combobox"]').fill(words);
  };
  await search("/en", "how many pallets");
  await expect(page.locator(".site-search-hit").first()).toHaveAttribute("href", "/en/bulk-olive-oil/container-planner");
  // The ORZETA packs: the page first, then its sizes.
  for (const [words, path, sizes] of [["tin", "tins", 6], ["pet", "pet", 2]] as const) {
    await search("/en", words);
    await expect(page.locator(".site-search-hit").first()).toHaveAttribute("href", `/en/packaged-products/${path}`);
    await expect(page.locator(`.site-search-hit[href^="/en/packaged-products/${path}#pack-"]`)).toHaveCount(sizes);
  }
  await search("/en", "tariff");
  await expect(page.locator('.site-search-hit[href="/en/global-export/import-duties"]')).toBeVisible();
  for (const [words, path] of [["landed cost", "solutions/landed-cost"], ["market price", "market-prices"], ["fsvp", "global-export/import-to-usa"], ["quota", "global-export/duty-free-quotas"], ["ppwr", "private-label/eu-packaging-rules"], ["batch number", "quality/check-a-lot"], ["rfq", "bulk-olive-oil/purchase-specification"],
    ["market report", "market-report"], ["tunisia or spain", "global-export/tunisia-or-spain-for-usa"], ["harvest forecast", "harvest-watch"], ["white label", "private-label/white-label-or-private-label"], ["shelf price", "solutions/shop-price"], ["supply plan", "solutions/supply-planner"],
    ["compare offers", "solutions/compare-offers"], ["price alert", "price-alert"], ["widget", "price-box"], ["appointment", "book-a-call"], ["company profile", "company-presentation"]] as const) {
    await search("/en", words);
    await expect(page.locator(`.site-search-hit[href="/en/${path}"]`)).toBeVisible();
  }
  await search("/en", "barcode");
  await expect(page.locator('.site-search-hit[href="/en/questions#group-4"]')).toBeVisible();
  await search("/ru", "Шетуи");
  await expect(page.locator('.site-search-hit[href^="/ru/guides/chemlali-chetoui-picual"]')).toBeVisible();
  await search("/en", "pomace");
  await expect(page.locator('.site-search-hit[href="/en/glossary#letter-O"], .site-search-hit[href="/en/glossary#letter-P"]').first()).toBeVisible();
});

test("landed cost: the buyer's own numbers, costs inside the price left out", async ({ page }) => {
  await page.goto("/en/solutions/landed-cost");
  const box = page.locator(".tool-landed");
  await expect(box.locator(".tool-empty")).toBeVisible();
  await box.getByLabel("Oil price per kg").fill("4");
  await box.getByLabel("Quantity in kg").fill("10000");
  await box.getByLabel("Freight", { exact: true }).fill("2000");
  await box.getByLabel("Import duty, %").fill("10");
  await box.getByLabel("Import duty per kg").fill("0,05");
  // (40,000 + 2,000) × 10% + 500 = 4,700 of duty; 46,700 in all.
  await expect(box.locator(".calc-result strong").nth(0)).toHaveText("€46,700");
  await expect(box.locator(".calc-result strong").nth(1)).toHaveText("€4.67");
  await box.locator('label:has(input[value="cif"])').first().click();
  await expect(box.getByLabel("Freight", { exact: true })).toHaveCount(0);
  await expect(box.locator(".calc-result strong").nth(0)).toHaveText("€44,500");
});

test("bottling and packaging rules answer the buyer", async ({ page }) => {
  await page.goto("/en/private-label/bottle-at-origin");
  // A size picked before the page is ready would be lost.
  await page.waitForLoadState("networkidle");
  const box = page.locator(".tool-bottling");
  await box.getByLabel("Bottle size").selectOption("1000");
  await box.getByLabel("Bulk oil price per kg").fill("5");
  await box.getByLabel("Bottle, cap, label and carton, each").fill("1");
  await box.getByLabel("Price of one finished bottle").fill("5");
  // 0.916 kg × 5 + 1 = 5.58 at home, 5.00 in Tunisia.
  await expect(box.locator(".tool-ok")).toHaveText("Bottling in Tunisia costs €0.58 less per bottle.");
  await expect(box.locator('.tool-duel li[data-best="true"]')).toContainText("Bottled in Tunisia");

  await page.goto("/en/private-label/eu-packaging-rules");
  await expect(page.locator(".tool-rules .co-checks li")).toHaveCount(5);
  await choose(page.locator('.tool-rules input[value="pet"]'));
  await expect(page.locator(".tool-rules .co-checks li")).toHaveCount(6);
  await choose(page.locator('.tool-rules input[value="orzeta"]'));
  await expect(page.locator(".tool-role")).toContainText("OLIVED is responsible");
});

test("purchase specification: the sheet follows the choices, prints alone and reaches the form", async ({ page }) => {
  await page.goto("/en/bulk-olive-oil/purchase-specification");
  // Words typed before the page is ready would be lost.
  await page.waitForLoadState("networkidle");
  const box = page.locator(".tool-spec");
  await box.getByLabel("Your company").fill("Test Foods");
  await box.getByLabel("Quantity in tonnes").fill("20");
  await box.getByLabel("Port or city of delivery").fill("Hamburg");
  await box.getByLabel("Free acidity (%)").fill("≤ 0.30");
  await expect(page.locator(".buy-sheet")).toContainText("≤ 0.30 %");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".buy-sheet")).toBeVisible();
  await expect(page.locator(".site-header")).toBeHidden();
  await expect(page.locator(".tool-spec input").first()).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Send it to OLIVED" }).click();
  await page.waitForURL(/\/en\/contact\?/);
  const card = page.locator(".req-card");
  await card.getByRole("button", { name: /^Show all/ }).click();
  await expect(card.locator("li").filter({ hasText: "Free acidity" })).toContainText("≤ 0.30 %");
  await expect(card.locator("li").filter({ hasText: "Port or city of delivery" })).toContainText("Hamburg");
  await expect(page.locator('input[name="company"]')).toHaveValue("Test Foods");
  await expect(page.locator('input[name="order-quantity"]')).toHaveValue("20");
});

test("trade facts: prices or a clear message, the US steps, the quotas, organic and the lot form", async ({ page }) => {
  await page.goto("/en/market-prices");
  // The prices come from the Commission's service: without it the page says so and links to the source.
  await expect(page.locator("#prices :is(.price-table, .tool-warn)")).toBeVisible();
  await expect(page.locator("#weekly :is(.price-table, .tool-warn)")).toBeVisible();
  if (await page.locator("#prices .price-table").count()) {
    await expect(page.locator("#prices tbody tr").first()).toContainText("Tunisia");
    expect(await page.locator("#prices tbody tr").count()).toBeGreaterThan(8);
    await page.locator("#chart .price-plot").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("#chart .price-tip")).toBeVisible();
    await expect(page.locator('#prices tr[data-code="PS"]')).toContainText("Palestine");
    await expect(page.locator('tr[data-code="IL"]')).toHaveCount(0);
    // The currency and the weight change every price, and each table can be downloaded.
    await expect(page.locator(".price-figures li")).toHaveCount(4);
    const unit = (name: string) => page.locator(".price-units button", { hasText: name });
    await expect(page.locator(".price-units div").first().locator("button")).toHaveCount(7);
    await unit("TND").click();
    await expect(page.locator('#prices tr[data-code="TN"] td').first()).toHaveText(/^TND\s\d+\.\d\d$/);
    await expect(page.locator(".price-rate")).toContainText("European Commission");
    await unit("EUR").click();
    await unit("per tonne").click();
    await expect(page.locator('#prices tr[data-code="TN"] td').first()).toHaveText(/^€\d,\d{3}$/);
    await unit("per kg").click();
    await expect(page.locator('#prices tr[data-code="TN"] td').first()).toHaveText(/^€\d\.\d\d$/);
    const [csv] = await Promise.all([page.waitForEvent("download"), page.locator("#prices .price-download").click()]);
    expect(csv.suggestedFilename()).toBe("olive-oil-prices-producers.csv");
    // The list of buying countries starts short; the search and the button reach the others.
    const visible = page.locator("#buyers tbody tr:visible");
    await expect(visible).toHaveCount(12);
    await page.locator("#buyers input").fill("japan");
    await expect(visible).toHaveCount(1);
    await page.locator("#buyers input").fill("zzz");
    await expect(page.locator('#buyers [role="status"]')).toBeVisible();
    await page.locator("#buyers input").fill("");
    await page.locator("#buyers .ux-button").click();
    expect(await visible.count()).toBeGreaterThan(60);
  }
  await expect(page.locator('#prices a[href*="ec.europa.eu/eurostat"]')).toBeVisible();
  await expect(page.locator('#weekly a[href*="agriculture.ec.europa.eu"]')).toBeVisible();
  await page.goto("/en/global-export/import-to-usa");
  await expect(page.locator("#steps .fact-cards li")).toHaveCount(6);
  await expect(page.locator('#duty a[href*="hts.usitc.gov"]')).toBeVisible();
  await page.goto("/en/global-export/duty-free-quotas");
  await expect(page.locator("#uk .fact-bars li")).toHaveCount(7);
  await page.goto("/en/private-label/organic");
  await expect(page.locator('#start a[href*="grade=Organic"]')).toBeVisible();
  await page.goto("/en/quality/check-a-lot");
  await page.locator("#check input").fill("OL-TEST-1");
  await page.locator("#check button").click();
  await page.waitForURL(/topic=Lot\+verification%3A\+OL-TEST-1/);
});

test("information pages: a short header, the list of sections and a closing box, no photo hero", async ({ page }) => {
  for (const path of ["/en/questions", "/en/glossary", "/en/buyers/hotels", "/en/buyers/cosmetics", "/en/buyers/supermarkets", "/en/buyers/importers", "/en/quality/grade-checker", "/en/bulk-olive-oil/calculator", "/en/harvest-report", "/en/trade-fairs", "/ar/newsletter", "/en/sample-box", "/en/guides", "/en/guides/bulk-formats", "/en/guides/import-documents", "/en/bulk-olive-oil/container-planner", "/en/guides/olive-oil-grades-compared", "/ar/tunisian-olive-oil", "/ar/market-prices", "/de/solutions/landed-cost", "/ja/market-report", "/ar/harvest-watch", "/fr/global-export/eu-quota-news", "/ru/global-export/tunisia-or-spain-for-usa", "/ko/solutions/supply-planner", "/en/solutions/compare-offers", "/ar/price-alert", "/de/price-box", "/ja/book-a-call", "/ru/company-presentation"]) {
    await page.goto(path);
    await expect(page.locator(".info-head h1")).toHaveCount(1);
    await expect(page.locator(".ux-hero")).toHaveCount(0);
    await expect(page.locator(".info-toc a").first()).toBeVisible();
    await expect(page.locator(".info-end .ux-button").first()).toBeVisible();
  }
  await page.goto("/en/questions");
  await expect(page.locator(".info-toc a")).toHaveCount(5);
  await page.locator('.info-toc a[href="#group-3"]').click();
  await expect(page).toHaveURL(/#group-3$/);
  await expect(page.locator('.info-toc a[href="#group-3"]')).toHaveAttribute("aria-current", "location");
  // Supermarkets keeps the ORZETA shelf photo, inside the page.
  await page.goto("/en/buyers/supermarkets");
  await expect(page.locator(".info-photo img")).toBeVisible();
});

test("the logo preview shows the PET bottle and the tin on their own models, without a brand", async ({ page }) => {
  const models: string[] = [];
  page.on("response", (r) => { if (r.url().endsWith(".glb") && r.ok()) models.push(new URL(r.url()).pathname); });
  await page.goto("/fr/private-label/logo-preview");
  const pack = page.locator(".logo-tool select").first();
  // A choice made before the page is ready is lost: the first model shows that it is ready.
  await expect.poll(() => models.length).toBeGreaterThan(0);
  for (const [id, file, name] of [["pet-1000", "pet-1l", "PET · 1 L"], ["pet-5000", "pet-5l", "PET · 5 L"], ["tin-250", "tin-250ml", "· 250 ml"], ["tin-750", "tin-750ml", "· 750 ml"], ["tin-2000", "tin-2l", "· 2 L"], ["tin-5000", "tin-5l", "· 5 L"]] as const) {
    await pack.selectOption(id);
    await expect(pack.locator("option:checked")).toContainText(name);
    await expect.poll(() => models).toContain(`/studio/models/${file}.glb`);
    const model = await page.request.get(`/studio/models/${file}.glb`);
    expect((await model.body()).toString("latin1")).not.toMatch(/image\/png|image\/webp|Grove Signature|Orange wrap label|ORZETA_/);
  }
  await expect(page.locator(".logo-tool canvas").first()).toBeVisible();
});

test("the ORZETA formats open the tins and the PET bottles, each size in 3D", async ({ page }) => {
  const models: string[] = [];
  page.on("response", (r) => { if (r.url().endsWith(".glb") && r.ok()) models.push(new URL(r.url()).pathname); });
  await page.goto("/en/packaged-products");
  await expect(page.locator("#explore, .pack-wall")).toHaveCount(0);
  const formats = page.locator("#foodservice .ux-tile");
  await expect(formats).toHaveCount(3);
  await expect(formats.nth(1).getByRole("link")).toHaveAttribute("href", "/en/packaged-products/pet");
  await formats.nth(2).getByRole("link").click();
  await expect(page).toHaveURL(/\/en\/packaged-products\/tins$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Tins, from 250 ml to 5 L");
  await expect(page.getByRole("tab")).toHaveCount(6);
  await page.locator(".pack-3d").scrollIntoViewIfNeeded();
  await expect.poll(() => models).toContain("/models/orzeta/pack-tin-250ml.glb");
  // A photo opens its size in 3D.
  await page.getByRole("link", { name: "See Tin · 2 L in 3D" }).click();
  const chosen = page.getByRole("tab", { selected: true });
  await expect(chosen).toContainText("Tin · 2 L");
  await expect.poll(() => models).toContain("/models/orzeta/pack-tin-2l.glb");
  await expect(page.locator(".pack-3d .o3d-canvas.is-ready")).toBeVisible({ timeout: 20000 });
  await expect(page.locator(".pack-3d .o3d-stage")).toBeInViewport();
  // The search's address opens the PET page on the size.
  await page.goto("/en/packaged-products/pet#pack-pet-5l");
  await expect(page.getByRole("tab")).toHaveCount(2);
  await expect(chosen).toContainText("PET · 5 L");
  await expect.poll(() => models).toContain("/models/orzeta/pack-pet-5l.glb");
});

test("Tunisia or Spain for the USA: the duty of each origin is in the cost", async ({ page }) => {
  await page.goto("/en/global-export/tunisia-or-spain-for-usa");
  const box = page.locator(".tool-landed");
  await expect(box.locator(".tool-empty")).toBeVisible();
  await box.getByLabel("Tunisia: price per kg, USD").fill("4");
  await box.getByLabel("Tunisia: freight per kg, USD").fill("0.30");
  await box.getByLabel("Spain: price per kg, USD").fill("4");
  await box.getByLabel("Spain: freight per kg, USD").fill("0.30");
  await box.getByLabel("Quantity in kg").fill("20000");
  // Tunisia: 4 + 0.30 + 0.05. Spain: 4 + 0.30 + 10%, the normal duty inside.
  await expect(box.locator(".tool-duel strong")).toHaveText(["$4.35", "$4.70"]);
  await expect(box.locator('.tool-duel [data-best="true"]')).toContainText("Tunisia");
  await expect(box.locator(".tool-headline")).toContainText("$7,000");
  // Türkiye pays 12.5% on top of the normal duty; large packs have the lower one.
  await box.locator("select").first().selectOption("TR");
  await expect(box.locator(".tool-duel strong").nth(1)).toHaveText("$4.85");
  await box.locator('label:has(input[value="large"])').first().click();
  await expect(box.locator(".tool-duel strong").first()).toHaveText("$4.33");
});

test("shop price: from the cost to the shelf, and back", async ({ page }) => {
  await page.goto("/en/solutions/shop-price");
  const box = page.locator(".tool-landed");
  const typed = box.locator('.calc-fields input[type="text"]');
  // 4 / 0.8 = 5 to the shop, / 0.5 = 10 without VAT, 11 on the shelf. Typed again if the page was not ready yet.
  await expect(async () => {
    for (const [i, value] of ["4", "20", "50", "10"].entries()) {
      await typed.nth(i).fill("");
      await typed.nth(i).fill(value);
    }
    await expect(box.locator(".calc-result strong").nth(0)).toHaveText("€5.00", { timeout: 1000 });
  }).toPass({ timeout: 15_000 });
  await expect(box.locator(".calc-result strong").nth(1)).toHaveText("€10.00");
  await expect(box.locator(".calc-result strong").nth(2)).toHaveText("€11.00");
  await box.locator('label:has(input[value="cost"])').first().click();
  await typed.nth(0).fill("11");
  await expect(box.locator(".calc-result strong").nth(0)).toHaveText("€4.00");
  await typed.nth(1).fill("100");
  await expect(box.locator(".tool-empty")).toBeVisible();
});

test("white label or private label: five answers give a way to start", async ({ page }) => {
  await page.goto("/en/private-label/white-label-or-private-label");
  const box = page.locator(".tool-finder");
  const answer = (question: number, choice: number) => box.locator("fieldset").nth(question).locator("label").nth(choice).click();
  for (let i = 0; i < 5; i++) await answer(i, 0);
  await expect(box.locator(".tool-suggest strong")).toHaveText("Start with white label");
  for (let i = 0; i < 5; i++) await answer(i, 1);
  await expect(box.locator(".tool-suggest strong")).toHaveText("Choose private label");
  await expect(box.locator(".tool-suggest a").first()).toBeVisible();
});

test("supply planner: the year is shared, changed and sent to the form", async ({ page }) => {
  await page.goto("/en/solutions/supply-planner", { waitUntil: "networkidle" });
  const box = page.locator(".tool-supply");
  await box.locator('.calc-fields input[type="text"]:not(.date-input)').fill("60000");
  await expect(box.locator("tbody tr")).toHaveCount(4);
  await expect(box.locator("tbody input").first()).toHaveValue("15000");
  await box.locator("tbody input").first().fill("20000");
  await expect(box.locator(".tool-warn")).toContainText("65,000");
  await expect(box.locator("tfoot")).toContainText("65,000 kg");
  const [ics] = await Promise.all([page.waitForEvent("download"), box.locator(".ux-actions button").nth(1).click()]);
  expect(ics.suggestedFilename()).toBe("olive-oil-supply-plan.ics");
  await box.locator(".ux-actions button").first().click();
  await page.waitForURL(/\/en\/contact\?/);
  await expect(page.locator(".req-card")).toContainText("20,000 kg");
});

test("market news: the report months, the harvest table and the quota news with their sources", async ({ page }) => {
  await page.goto("/en/harvest-watch");
  await expect(page.locator("main table tbody tr")).toHaveCount(8);
  await page.goto("/en/global-export/eu-quota-news");
  await expect(page.locator(".news-list > li")).toHaveCount(5);
  await expect(page.locator('.news-list a[href*="agriculture.ec.europa.eu"]')).toBeVisible();
  await page.goto("/en/market-report");
  // Without the answer of Eurostat the page says so.
  await expect(page.locator("main :is(.price-table, .tool-warn)").first()).toBeVisible();
  const earlier = page.locator('main a[href^="/en/market-report/20"]').first();
  if (await earlier.count()) {
    const href = await earlier.getAttribute("href");
    await earlier.click();
    await page.waitForURL(`**${href}`);
    await expect(page.locator(".price-table").first()).toContainText("Tunisia");
  }
});

test("compare offers: different units and delivery terms become one cost per litre", async ({ page }) => {
  await page.goto("/en/solutions/compare-offers");
  await page.waitForLoadState("networkidle");
  const box = page.locator(".tool-offers");
  await expect(box.locator(".tool-empty")).toBeVisible();
  await box.getByLabel("Quantity in kg").fill("10000");
  const offer = (n: number) => box.locator(".offer-list section").nth(n);
  await offer(0).getByLabel("Supplier").fill("Mill A");
  await offer(0).getByLabel("Price", { exact: true }).fill("4000");
  await offer(0).getByLabel("The price is for one").selectOption("tonne");
  await offer(0).getByLabel("Freight").fill("2000");
  await offer(1).getByLabel("Supplier").fill("Mill B");
  await offer(1).getByLabel("Price", { exact: true }).fill("4");
  await offer(1).getByLabel("The price is for one").selectOption("litre");
  await offer(1).getByLabel("The price includes").selectOption("door");
  await expect(offer(1).getByLabel("Freight")).toHaveCount(0);
  // A: 4.00 + 0.20 a kilo = 3.85 a litre. B: 4.00 a litre, delivered.
  await expect(box.locator(".tool-duel strong")).toHaveText(["€3.85", "€4.00"]);
  await expect(box.locator(".tool-headline")).toHaveText("Mill A costs €0.15 less per litre than Mill B.");
  await expect(box.locator(".tool-ok")).toContainText("€1,668");
  await expect(box.locator(".tool-warn")).toHaveCount(0);
  await box.locator(".offer-add").click();
  await offer(2).getByLabel("Price", { exact: true }).fill("3");
  await offer(2).getByLabel("The price is for one").selectOption("bottle");
  await expect(box.locator('.tool-duel [data-best="true"]')).toContainText("Mill A");
  await expect(box.locator(".tool-warn")).toBeVisible();
  await offer(2).getByRole("button", { name: "Remove this offer" }).click();
  await expect(box.locator(".tool-duel li")).toHaveCount(2);
});

test("price alert: asked for, started and stopped from the links of the email", async ({ page }, info) => {
  const asked: unknown[] = [];
  await page.route("**/api/price-alerts", (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    asked.push(route.request().postDataJSON());
    return route.fulfill({ status: 201, headers: CORS, json: { success: true } });
  });
  await page.goto("/en/price-alert");
  await page.waitForLoadState("networkidle");
  const form = page.locator(".alert-form");
  await form.locator('[type="submit"]').click();
  await expect(form.locator('[role="alert"]')).toBeVisible();
  expect(asked).toHaveLength(0);
  await choose(form.locator('input[value="down"]'));
  await choose(form.locator('input[value="10"]'));
  await form.locator('[name="email"]').fill("buyer@example.com");
  await form.locator('[type="submit"]').click();
  await expect(page.locator(".ux-sample-done")).toContainText("Check your inbox");
  expect(asked[0]).toMatchObject({ email: "buyer@example.com", locale: "en", direction: "down", percent: 10 });

  // The test server has one alert waiting for each browser (e2e-server.ts).
  const token = info.project.name[0]!.repeat(43);
  const done = page.locator(".ux-sample-done");
  await page.goto("/en");
  await page.goto(`/en/price-alert#confirm=${token}`);
  await done.getByRole("button").click();
  await expect(done).toContainText("Your alert is on");
  await expect(page).toHaveURL(/\/price-alert$/);
  // Cancelled at once, then from the link of an email: cancelled twice is cancelled.
  await done.getByRole("button", { name: "Cancel my alert" }).click();
  await expect(done).toContainText("Your alert is cancelled");
  await expect(done.getByRole("button")).toHaveCount(0);
  await page.goto("/en");
  await page.goto(`/en/price-alert#stop=${token}`);
  await done.getByRole("button").click();
  await expect(done).toContainText("Your alert is cancelled");
  await page.goto("/en");
  await page.goto(`/en/price-alert#confirm=${"x".repeat(43)}`);
  await done.getByRole("button").click();
  await expect(done.locator('[role="alert"]')).toContainText("no longer valid");
});

test("price alert: the cancel button sends the link to the buyer's own address", async ({ page }) => {
  const asked: unknown[] = [];
  await page.route("**/api/price-alerts/stop-link", (route) => {
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    asked.push(route.request().postDataJSON());
    return route.fulfill({ status: 202, headers: CORS, json: { success: true } });
  });
  await page.goto("/en/price-alert");
  await page.waitForLoadState("networkidle");
  const form = page.locator(".alert-form");
  await form.getByRole("button", { name: "Cancel my alert" }).click();
  await expect(form.locator('[role="alert"]')).toBeVisible();
  await expect(form.locator('[name="email"]')).toBeFocused();
  expect(asked).toHaveLength(0);
  await form.locator('[name="email"]').fill("buyer@example.com");
  await form.getByRole("button", { name: "Cancel my alert" }).click();
  await expect(page.locator(".ux-sample-done")).toContainText("a link to cancel it");
  expect(asked).toEqual([{ email: "buyer@example.com", locale: "en" }]);
});

test("price box: every website may show it, and only it", async ({ page, request }) => {
  await page.goto("/en/price-box");
  await page.waitForLoadState("networkidle");
  const code = page.locator(".box-code");
  await page.locator(".box-tool select").selectOption("ar");
  await choose(page.locator('.box-tool input[value="dark"]'));
  await expect(code).toHaveValue(/olived\.tn\/embed\/olive-oil-price\?lang=ar&amp;theme=dark"/);
  const box = page.frameLocator(".box-preview");
  await expect(box.locator('html[lang="ar"][dir="rtl"] h1')).toBeVisible();
  await expect(box.locator('a[href="https://olived.tn/ar/market-prices"]')).toHaveText("OLIVED");
  const embed = await request.get("/embed/olive-oil-price?lang=<script>");
  expect(embed.headers()["x-frame-options"]).toBeUndefined();
  expect(embed.headers()["content-security-policy"]).toContain("frame-ancestors *");
  expect(await embed.text()).not.toContain("<script");
  const home = await request.get("/en");
  expect(home.headers()["x-frame-options"]).toBe("DENY");
  expect(home.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
});

test("book a call: a day, an hour and a phone number when one is needed", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/market-prices");
  await page.goto("/en/book-a-call");
  await page.waitForLoadState("networkidle");
  await expect(page.locator('[name="callDay"]')).toHaveCount(10);
  await fillDetails(page);
  const submit = page.locator('.ux-lead [type="submit"]');
  await submit.click();
  await expect(page.locator(".ux-sample-error").first()).toHaveText("Choose a day and a time");
  await page.locator('[name="callDay"]').nth(2).check();
  await page.locator('[name="callTime"]').nth(1).check();
  await choose(page.locator('.call-vias input[value="WhatsApp"]'));
  await submit.click();
  await expect(page.locator(".ux-sample-error")).toHaveText("We need your phone number for this call");
  expect(sent).toHaveLength(0);
  await page.locator('[name="phone"]').fill("+49 30 000000");
  await submit.click();
  await expect(page.locator(".ux-sample-done")).toBeVisible();
  expect(sent[0]).toMatchObject({ source: "call", interests: ["call"], phone: "+49 30 000000", page: "/book-a-call", details: { callVia: "WhatsApp", callTopic: "Bulk Olive Oil" } });
  const details = sent[0]!.details as Record<string, string>;
  expect(details.callDay).toMatch(/^(Monday|Tuesday|Wednesday|Thursday|Friday),? \d/);
  expect(details.callTime).toMatch(/^10:00 in Tunisia/);
});

test("book a call: the test server accepts a video call without a phone number", async ({ page }) => {
  await page.goto("/fr/book-a-call");
  await page.waitForLoadState("networkidle");
  await fillDetails(page);
  await page.locator('[name="callTime"]').first().check();
  // Quicker than a person, the form would be taken for a bot.
  await page.waitForTimeout(3500);
  await page.locator('.ux-lead [type="submit"]').click();
  await expect(page.locator(".ux-sample-done")).toBeVisible();
});

test("company presentation: the slides and a PDF in each language", async ({ page, request }) => {
  await page.goto("/fr/company-presentation");
  await expect(page.locator(".deck-slide")).toHaveCount(11);
  await expect(page.locator(".deck-languages a")).toHaveCount(13);
  for (const a of await page.locator("a[download]").all()) {
    const file = await request.get((await a.getAttribute("href"))!);
    expect(file.ok()).toBe(true);
    expect((await file.body()).subarray(0, 5).toString()).toBe("%PDF-");
  }
});

test("cookies: nothing optional before the choice, refused or accepted, and changed later", async ({ browser, baseURL }) => {
  // The other tests start with the question already answered (playwright.config.ts).
  const context = await browser.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
  const page = awake(await context.newPage());
  const told: unknown[] = [];
  await page.route("**/api/visits**", (route) => {
    if (route.request().method() === "POST" && route.request().url().endsWith("/return")) told.push(route.request().postDataJSON());
    return route.fulfill({ status: 204, headers: CORS });
  });
  const names = async () => (await context.cookies()).map((c) => c.name).filter((n) => n !== "NEXT_LOCALE").sort();
  const banner = page.locator(".cookie-banner");
  await page.goto("/en");
  await expect(banner).toBeVisible();
  expect(await names()).toEqual([]);
  await banner.getByRole("button", { name: "Refuse" }).click();
  await expect(banner).toHaveCount(0);
  await page.goto("/en/quality");
  await page.waitForLoadState("networkidle");
  await expect(banner).toHaveCount(0);
  expect(await names()).toEqual(["olived_cookies"]);
  expect(told).toEqual([]);

  await page.locator(".site-footer").getByRole("link", { name: "Cookies" }).click();
  const settings = page.locator(".cookie-settings");
  await expect(settings).toContainText("You refused");
  await settings.getByRole("button", { name: "Accept" }).click();
  await expect(settings).toContainText("You accepted");
  await expect.poll(() => told).toEqual([{ back: false }]);
  expect(await names()).toEqual(["olived_cookies", "olived_seen"]);
  // Another page of the same day is not another visitor; another day is a return.
  await page.goto("/en/quality");
  await page.waitForLoadState("networkidle");
  expect(told).toHaveLength(1);
  await context.addCookies([{ name: "olived_seen", value: "2026-01-01", url: baseURL! }]);
  await page.goto("/en/quality");
  await expect.poll(() => told).toEqual([{ back: false }, { back: true }]);
  await page.goto("/en/cookies");
  await settings.getByRole("button", { name: "Refuse" }).click();
  await expect(settings).toContainText("You refused");
  expect(await names()).toEqual(["olived_cookies"]);
  await context.close();
});

test("visits: each page is counted once, without a cookie, unless the browser asks not to", async ({ page, browser, baseURL }) => {
  const seen: Record<string, string>[] = [];
  const listen = (p: Page) => p.route("**/api/visits", (route) => {
    if (route.request().method() === "POST") seen.push(route.request().postDataJSON());
    return route.fulfill({ status: 204, headers: CORS });
  });
  await listen(page);
  await page.goto("/de/quality");
  await expect.poll(() => seen.length).toBe(1);
  await page.locator('main a[href="/de/quality/laboratory"], main a[href="/de/quality/certifications"]').first().click();
  await expect.poll(() => seen.length).toBe(2);
  expect(seen[0]).toMatchObject({ path: "/quality", locale: "de", referrer: "" });
  expect(seen[1]!.path).toMatch(/^\/quality\//);
  expect((await page.context().cookies()).filter((c) => c.name !== "NEXT_LOCALE" && c.name !== "olived_cookies")).toHaveLength(0);
  const quiet = await browser.newContext({ baseURL });
  await quiet.addInitScript(() => Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true }));
  const other = await quiet.newPage();
  await listen(other);
  await other.goto("/de/quality");
  await other.waitForLoadState("networkidle");
  expect(seen).toHaveLength(2);
  await quiet.close();
});

test("OLIVED Studio page: the four steps change the picture, then the five things it does", async ({ page }) => {
  await page.goto("/en/private-label/label-design");
  const tabs = page.locator(".ux-studio-stage [role=tab]");
  await expect(tabs).toHaveCount(4);
  await expect(async () => {
    await tabs.nth(2).click();
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true", { timeout: 1000 });
  }).toPass();
  await expect(page.locator(".ux-studio-stage img.is-on")).toHaveAttribute("alt", /sides with the market checklist/);
  await expect(page.locator(".ux-studio-points li")).toHaveCount(5);
  await expect(page.locator(".ux-hero a[href='/studio']")).toBeVisible();
});

const TOPIC_PAGES = [
  "/quality/mineral-oil-moah", "/global-export/import-to-china", "/global-export/import-to-brazil", "/solutions/reserve-your-oil", "/guides/avoid-fake-olive-oil",
  "/quality/supplier-file", "/quality/storage-and-shelf-life", "/quality/carbon-footprint", "/maison/film", "/tunisian-olive-oil/data",
  "/global-export/shipping-times", "/my-olived",
  "/global-export/import-to-uk", "/global-export/import-to-canada", "/global-export/import-to-japan", "/global-export/import-to-germany",
  "/global-export/import-to-saudi-arabia", "/tender", "/packaged-products/sales-kit", "/guides/safe-payment", "/solutions/taste-finder",
  "/privacy", "/maison/team", "/global-export/import-to-france", "/global-export/import-to-italy", "/global-export/import-to-spain",
  "/global-export/import-to-netherlands", "/global-export/import-to-south-korea", "/global-export/import-to-uae",
];

test("topic pages: all open in a left-to-right, an Arabic and a Chinese language without sideways scroll", async ({ page }) => {
  for (const lang of ["de", "ar", "zh-Hans"]) {
    for (const path of TOPIC_PAGES) {
      const res = await page.goto(`/${lang}${path}`);
      expect(res?.status(), `${lang}${path}`).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${lang}${path}`).toBeLessThanOrEqual(1);
    }
  }
});

test("topic pages: the MOAH limits, the China codes and the Brazil figures", async ({ page }) => {
  await page.goto("/en/quality/mineral-oil-moah");
  await expect(page.locator("table tbody tr")).toHaveCount(5);
  await expect(page.locator("table tbody tr").first()).toContainText("4.0 mg/kg");
  await expect(page.locator("table tbody tr").first()).toContainText("March 1, 2027");
  await page.goto("/en/global-export/import-to-china");
  await expect(page.locator("table tbody tr")).toHaveCount(4);
  await expect(page.locator("table")).toContainText("1509.20.00");
  await page.goto("/en/global-export/import-to-brazil");
  await expect(page.locator("main")).toContainText("1509.20.00");
});

test("sales kit: the photos, the ZIP and the 14 sheets are there to download, and the texts copy", async ({ page, request }) => {
  await page.goto("/fr/packaged-products/sales-kit");
  await expect(page.locator(".kit-photos li")).toHaveCount(18);
  // Every photo fits in the screen (the page hides what is too wide).
  expect(await page.locator(".kit-photos a").evaluateAll((all) => all.filter((a) => a.getBoundingClientRect().right > window.innerWidth + 1 || a.getBoundingClientRect().width < 90).length)).toBe(0);
  const links = await page.locator("main a[download]").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
  // 18 photos, the ZIP, the sheet in French and in the 13 other languages.
  expect(new Set(links).size).toBe(33);
  for (const answer of await Promise.all(links.map((href) => request.head(href)))) expect(answer.status(), answer.url()).toBe(200);
  await expect(page.locator("main")).not.toContainText("· 0 MB");
  await expect(page.locator(".kit-texts textarea")).toHaveCount(4);
  await expect(page.locator(".kit-texts textarea").nth(1)).toHaveValue(/ORZETA Sun Signature/);
});

test("tender: a file or a few words are asked for, a wrong file is refused, and the specification is sent", async ({ page }) => {
  await page.goto("/en/tender");
  const form = page.locator(".tender-form");
  const file = form.locator("input[type=file]");
  const send = form.getByRole("button", { name: /send/i });
  await form.locator("[name=fullName]").fill("Tender Buyer");
  await form.locator("[name=company]").fill("Test Market");
  await form.locator("[name=email]").fill("tender@example.com");
  await form.locator("[name=country]").fill("Germany");
  await send.click();
  await expect(form.locator(".tender-file .ux-sample-error")).toBeVisible();
  await file.setInputFiles({ name: "spec.exe", mimeType: "application/octet-stream", buffer: Buffer.from("MZ") });
  await expect(form.locator(".tender-file .ux-sample-error")).toBeVisible();
  await expect(form.locator(".tender-file label")).toHaveAttribute("data-chosen", "false");
  await file.setInputFiles({ name: "specification.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n") });
  await expect(form.locator(".tender-file .ux-sample-error")).toHaveCount(0);
  await expect(form.locator(".tender-file strong")).toHaveText("specification.pdf");
  await form.locator("[name=tenderRef]").fill("T-2027-14");
  await form.locator("[name=incoterm]").selectOption("CIF");
  // The server refuses forms filled in less than a few seconds.
  await page.waitForTimeout(3500);
  await send.click();
  await expect(page.locator(".ux-sample-done")).toBeVisible({ timeout: 15000 });
  await expect(page.locator(".ux-sample-done strong")).not.toBeEmpty();
});

test("import guides: the five new countries have their figures, sources and tariff code", async ({ page }) => {
  for (const [slug, text] of [["uk", "7,723"], ["canada", "1509.20"], ["japan", "1509.20"], ["germany", "LUCID"], ["saudi-arabia", "SFDA"]] as const) {
    await page.goto(`/en/global-export/import-to-${slug}`);
    await expect(page.locator("main"), slug).toContainText(text);
  }
  await page.goto("/en/global-export/germany");
  await expect(page.locator("main a[href='/en/global-export/import-to-germany']").first()).toBeVisible();
});

test("import guides: the six later countries have their office, their rule and their sources", async ({ page }) => {
  for (const [slug, text, source] of [["france", "SYDEREP", "ademe.fr"], ["italy", "CONAI", "conai.org"], ["spain", "RPP", "miteco.gob.es"], ["netherlands", "Verpact", "business.gov.nl"],
    ["south-korea", "MFDS", "mfds.go.kr"], ["uae", "Montaji", "trade.gov"]] as const) {
    await page.goto(`/en/global-export/import-to-${slug}`);
    await expect(page.locator("main"), slug).toContainText(text);
    await expect(page.locator(`main a[href*="${source}"]`).first(), slug).toBeVisible();
  }
  await page.goto("/en/global-export");
  for (const slug of ["france", "south-korea", "uae"]) await expect(page.locator(`main a[href="/en/global-export/import-to-${slug}"]`).first()).toBeVisible();
});

test("home on a phone: the film carries the title and the buttons, the mission is read under it", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  for (const lang of ["en", "de", "ar", "ru"]) {
    await page.goto(`/${lang}`);
    const bottom = async (selector: string) => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().bottom);
    const top = async (selector: string) => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().top);
    const film = await bottom(".co-hero-film > img");
    expect(await top(".co-hero-film > img")).toBeLessThan(await top(".co-hero-film h1"));
    expect(await bottom(".co-hero-foot .ux-actions")).toBeLessThanOrEqual(film + 1);
    expect(await top(".co-commitment")).toBeGreaterThanOrEqual(film - 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  }
});

test("developer: the card opens from the footer, the team page and the search, and closes", async ({ page }) => {
  const card = page.locator(".dev-window");
  for (const lang of ["en", "ar"]) {
    await page.goto(`/${lang}/privacy`);
    const button = page.locator(".footer-developer");
    await button.click();
    await expect(card.getByRole("heading", { name: "Sami Chatteli" })).toBeVisible();
    expect(await card.locator("a").evaluateAll((all) => all.map((a) => a.getAttribute("href")!.split(":")[0]))).toEqual(["mailto", "tel", "https", "https"]);
    expect(await card.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(card).toHaveCount(0);
    // The page scrolls again, and nothing is wider than the screen.
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  }
  await page.goto("/en/maison/team");
  await page.locator(".team-developer").filter({ visible: true }).click();
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: "Close" }).click();
  await expect(card).toHaveCount(0);
  for (const words of ["developer", "developed by", "sami chatteli"]) {
    await page.locator(".search-toggle").filter({ visible: true }).first().click();
    await page.locator(".site-search input").fill(words);
    await page.locator(".site-search-hit", { hasText: "Sami Chatteli" }).click();
    await expect(page.locator(".site-search")).toHaveCount(0);
    await expect(card).toBeVisible();
    // A click beside the card closes it.
    await card.click({ position: { x: 4, y: 4 } });
    await expect(card).toHaveCount(0);
  }
});

test("privacy and team: linked from the footer and the menu, with a way to write to OLIVED", async ({ page }) => {
  await page.goto("/en");
  await page.locator(".site-footer").getByRole("link", { name: "Privacy", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/privacy$/);
  const main = page.locator("main");
  await expect(main.locator("h1").filter({ visible: true })).toHaveText("Your data at OLIVED");
  await expect(main.locator("table tbody tr").filter({ visible: true })).toHaveCount(6);
  await expect(main.locator('a[href^="mailto:"]').filter({ visible: true }).first()).toBeVisible();
  await page.goto("/en/maison/team");
  for (const email of ["Contact@olived.tn", "sales@olived.tn"]) {
    await expect(page.locator(`main a[href="mailto:${email}"]`).filter({ visible: true })).toBeVisible();
  }
  await expect(page.locator('main a[href^="https://wa.me/"]').first()).toBeVisible();
  // Nobody is shown before OLIVED gives a real name and photo.
  await expect(page.locator("main figure figcaption strong")).toHaveCount(0);
});

test("install: the site has what a phone needs, and the client space explains the steps", async ({ page, request }) => {
  await page.goto("/en");
  await page.locator(".site-footer").getByRole("link", { name: "Install OLIVED" }).click();
  await expect(page).toHaveURL(/\/en\/my-olived#install$/);
  await expect(page.locator("#install ol li")).toHaveCount(3);
  const link = await page.locator('link[rel="manifest"]').first().getAttribute("href");
  const manifest = await (await request.get(link!)).json();
  expect(manifest).toMatchObject({ name: "OLIVED", display: "standalone", start_url: "/my-olived" });
  for (const icon of [...manifest.icons.map((i: { src: string }) => i.src), "/apple-touch-icon.png"]) expect((await request.get(icon)).status(), icon).toBe(200);
  for (const url of [manifest.start_url, ...manifest.shortcuts.map((s: { url: string }) => s.url)]) expect((await request.get(url)).status(), url).toBeLessThan(400);
  // The browser says the site can be installed: the button is there, and asks the browser when pressed.
  await page.evaluate(() => {
    const offer = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt: async () => { document.body.dataset.asked = "yes"; },
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    });
    window.dispatchEvent(offer);
  });
  await page.locator("#install").getByRole("button", { name: "Install OLIVED" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-asked", "yes");
});

test("your logo: a plain background is taken away, a photo is left as it is", async ({ page }) => {
  await page.goto("/en/private-label/logo-preview");
  const file = page.locator('.logo-tool input[type="file"]');
  const clear = page.getByRole("checkbox", { name: "Remove the plain background of the logo" });
  await file.setInputFiles(await logoFile(page));
  await expect(clear).toBeChecked();
  await clear.uncheck();
  await expect(clear).not.toBeChecked();
  await file.setInputFiles(await logoFile(page, "photo"));
  await expect(clear).toHaveCount(0);
});

test("reserve your oil: the need is written in the contact form", async ({ page }) => {
  await page.goto("/en/solutions/reserve-your-oil");
  const tool = page.locator(".tool-reserve");
  await expect(tool.getByRole("button", { name: "Send this request" })).toHaveCount(0);
  await tool.getByLabel("Total quantity (tonnes)").fill("60");
  const first = tool.getByRole("combobox", { name: "First delivery" });
  const last = tool.getByRole("combobox", { name: "Last delivery" });
  // The last month cannot be before the first one; a later first month is said to be wrong.
  await pickDate(last, "2027-04");
  await pickDate(first, "2027-06");
  await expect(tool.locator(".tool-warn")).toBeVisible();
  await pickDate(first, "2027-02");
  await last.click();
  await expect(page.locator('.date-pop:popover-open [data-date="2027-01"]')).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("Escape");
  await pickDate(last, "2027-07");
  await expect(tool.locator(".tool-ok")).toContainText("10 t");
  await tool.getByRole("button", { name: "Send this request" }).click();
  await expect(page).toHaveURL(/\/en\/contact/);
  await page.locator(".req-card-more").click();
  await expect(page.locator(".req-card")).toContainText(/60[\s\S]*February 2027[\s\S]*July 2027/);
});

test("supplier checks: ten ticks, and the supplier file asks for the chosen documents", async ({ page }) => {
  await page.goto("/en/guides/avoid-fake-olive-oil");
  const boxes = page.locator(".topic-checks input");
  await expect(boxes).toHaveCount(10);
  await expect(page.locator(".topic-checks [data-level]")).toHaveAttribute("data-level", "low");
  for (let i = 0; i < 10; i++) await boxes.nth(i).check();
  await expect(page.locator(".topic-checks [data-level]")).toHaveAttribute("data-level", "high");
  await page.goto("/en/quality/supplier-file");
  const send = page.locator(".topic-checks .ux-button-primary");
  await expect(send).toBeDisabled();
  await page.locator(".topic-docs input").nth(1).check();
  await page.locator(".topic-docs input").nth(4).check();
  await send.click();
  await expect(page).toHaveURL(/\/en\/contact/);
  await expect(page.locator(".req-card li")).toHaveText([/documents/i, "Certificates", "Traceability"]);
});

test("a guide's list is a card in the request form: sent with the buyer's own words, or removed", async ({ page }) => {
  const sent = await answerEnquiries(page);
  await page.goto("/en/guides/avoid-fake-olive-oil");
  const ask = page.locator(".topic-checks .ux-button-primary");
  await ask.click();
  await page.waitForURL(/\/en\/contact/);
  const card = page.locator(".req-card");
  await expect(card).toContainText("How to avoid fake olive oil");
  await expect(card.locator("li")).toHaveCount(4);
  await card.getByRole("button", { name: "Show all (10)" }).click();
  await expect(card.locator("li")).toHaveCount(10);
  // The message is left to the buyer, and the subject is not asked twice.
  const message = page.locator('.quote-form [name="message"]');
  await expect(message).toHaveValue("");
  await expect(page.locator('.quote-form [name="subject"]')).toHaveCount(0);
  await message.fill("Can you answer before Friday?");
  await fillDetails(page);
  await review(page);
  await expect(page.locator(".quote-review")).toContainText("10. ");
  await send(page);
  await expect(page.locator(".quote-done")).toBeVisible();
  expect(String(sent[0]!.message)).toMatch(/^1\. [\s\S]+\n10\. .+\n\nCan you answer before Friday\?$/);
  expect(sent[0]!.details).toEqual({ subject: "How to avoid fake olive oil" });

  // Removed: an ordinary question again.
  await page.goto("/en/contact?interest=general&topic=Lot+123#enquiry");
  await expect(card).toContainText("Lot 123");
  await card.getByRole("button", { name: "Remove" }).click();
  await expect(card).toHaveCount(0);
  await expect(page.locator('.quote-form [name="subject"]')).toHaveValue("");
});

test("safe payment: the list is only done when all is ticked, and the button opens the contact form", async ({ page }) => {
  await page.goto("/en/guides/safe-payment");
  await expect(page.locator("table tbody tr")).toHaveCount(4);
  const boxes = page.locator(".topic-checks input");
  await expect(boxes).toHaveCount(8);
  const level = page.locator(".topic-checks [data-level]");
  for (let i = 0; i < 7; i++) await boxes.nth(i).check();
  // One open point is never "all done": the missing one can be the wrong bank account.
  await expect(level).toHaveAttribute("data-level", "mid");
  await boxes.nth(7).check();
  await expect(level).toHaveAttribute("data-level", "high");
  await page.getByRole("button", { name: "Ask OLIVED about payment" }).click();
  await expect(page).toHaveURL(/\/en\/contact/);
});

test("taste finder: four answers give an oil and a sample request already written", async ({ page }) => {
  await page.goto("/en/solutions/taste-finder");
  const result = page.locator(".tool-result");
  await expect(result).toContainText("Answer the four questions");
  for (const name of ["On finished dishes and salads", "Strong, bitter and spicy", "No", "ORZETA bottles, tins or PET"]) await page.getByRole("radio", { name, exact: true }).check();
  await expect(result).toContainText("A green, strong taste");
  await expect(result.locator(".topic-taste-bar")).toHaveAttribute("data-level", "strong");
  await expect(result).not.toContainText("organic certificate");
  await page.getByRole("radio", { name: "Yes", exact: true }).check();
  await expect(result).toContainText("organic certificate");
  await result.getByRole("button", { name: "Ask for this sample" }).click();
  await expect(page).toHaveURL(/\/en\/contact/);
  await expect(page.locator(".req-card")).toContainText(/We would like to taste this oil:[\s\S]*Start with[\s\S]*A green, strong taste/);
});

test("storage and carbon: the answers follow the choices", async ({ page }) => {
  await page.goto("/en/quality/storage-and-shelf-life");
  const risk = page.locator(".topic-risk");
  await page.getByRole("radio", { name: "Sunlight", exact: true }).check();
  await page.getByRole("radio", { name: "Above 25 °C", exact: true }).check();
  await expect(risk).toHaveAttribute("data-level", "high");
  await page.getByRole("radio", { name: "Tin", exact: true }).check();
  await page.getByRole("radio", { name: "Dark room or closed carton", exact: true }).check();
  await page.getByRole("radio", { name: "Below 18 °C", exact: true }).check();
  await expect(risk).toHaveAttribute("data-level", "low");
  await page.goto("/en/quality/carbon-footprint");
  await expect(page.locator(".topic-big strong")).toHaveText("65.8");
  await page.locator('.tool-spec input').first().fill("100");
  await expect(page.locator(".topic-big strong")).toHaveText("329");
});

test("film and open data: the steps of the film and the CSV files", async ({ page, request }) => {
  await page.goto("/en/maison/film");
  await expect(page.locator(".topic-film li")).toHaveCount(9);
  await page.locator(".topic-film li button").nth(4).click();
  await expect.poll(() => page.locator(".topic-film video").evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThanOrEqual(24.5);
  await expect(page.locator('.topic-film [aria-current="step"]')).toHaveCount(1);
  for (const name of ["tunisia-olive-oil-seasons", "olive-oil-harvest-by-country"]) {
    const res = await request.get(`/open-data/${name}.csv`);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("text/csv");
    expect((await res.text()).trim().split("\n").length).toBeGreaterThanOrEqual(4);
  }
  expect((await request.get("/open-data/other.csv")).status()).toBe(404);
  await page.goto("/en/tunisian-olive-oil/data");
  await expect(page.locator(".topic-copy textarea")).toHaveValue(/olived\.tn/);
});

test("simplified Chinese: its own pages, and a mainland browser is sent to them", async ({ page, browser, baseURL }) => {
  await page.goto("/zh-Hans/global-export/import-to-china");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  await expect(page.locator("main")).toContainText("特级初榨橄榄油");
  await expect(page.locator('link[rel="alternate"][hreflang="zh-Hans"]')).toHaveCount(1);
  const context = await browser.newContext({ locale: "zh-CN" });
  const mainland = await context.newPage();
  await mainland.goto(`${baseURL}/`);
  await expect(mainland).toHaveURL(/\/zh-Hans/);
  await context.close();
});

test("film controller: play, pause, the timeline by keyboard and full screen", async ({ page }) => {
  await page.goto("/en/maison/film");
  const video = page.locator(".topic-film video");
  const bar = page.locator(".topic-film-bar");
  const now = () => video.evaluate((v: HTMLVideoElement) => v.currentTime);
  await bar.getByRole("button", { name: "Play the film" }).click();
  await expect.poll(now).toBeGreaterThan(0.3);
  await bar.getByRole("button", { name: "Pause the film" }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  // The film has sound; one button turns it off and on.
  await expect(video).toHaveJSProperty("muted", false);
  await bar.getByRole("button", { name: "Turn the sound off" }).click();
  await expect(video).toHaveJSProperty("muted", true);
  await bar.getByRole("button", { name: "Turn the sound on" }).click();
  await expect(video).toHaveJSProperty("muted", false);
  const line = bar.getByRole("slider", { name: "Position in the film" });
  const before = await now();
  await line.press("ArrowRight");
  await line.press("ArrowRight");
  await expect.poll(now).toBeGreaterThan(before + 9);
  await expect(line).toHaveAttribute("aria-valuetext", /0:1\d · Picking by hand/);
  // An iPhone opens its own player instead, which a test cannot see.
  if (!(await page.evaluate(() => "requestFullscreen" in document.documentElement))) return;
  await bar.getByRole("button", { name: "Full screen", exact: true }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.className)).toBe("topic-film-screen");
  await bar.getByRole("button", { name: "Close full screen" }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
});

test("a link to a step opens the film at that step", async ({ page }) => {
  await page.goto("/en/maison/film?t=24.6");
  await expect(page.locator(".topic-film-time")).toHaveText(/^0:24 /);
  await expect(page.locator('.topic-film [aria-current="step"]')).toContainText("Washing");
});

test("storage film: loads only near the screen, plays there and pauses away from it", async ({ page }) => {
  for (const path of ["/en/maison", "/en/maison/film"]) {
    const asked: string[] = [];
    page.on("request", (r) => { if (r.url().includes("/videos/storage")) asked.push(r.url()); });
    await page.goto(path, { waitUntil: "load" });
    await page.waitForTimeout(1800);
    expect(asked).toEqual([]);
    const clip = page.locator(".co-clip video");
    const paused = () => clip.evaluate((v: HTMLVideoElement) => v.paused);
    await clip.scrollIntoViewIfNeeded();
    await expect(clip).toHaveClass(/is-playing/);
    await expect.poll(paused).toBe(false);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(paused).toBe(true);
    page.removeAllListeners("request");
  }
});

test("shipping times: the dates follow the port, the product, the route and the forwarder's days", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-03-01T10:00:00Z"));
  await page.goto("/en/global-export/shipping-times");
  const tool = page.locator(".tool-arrival");
  // Rotterdam, bulk: 14 days to prepare, 9 to 22 at sea, 3 to 7 at customs.
  await expect(tool.locator(".tool-headline")).toHaveText("March 27, 2027 to April 13, 2027");
  await expect(tool.locator(".tool-timeline li")).toHaveCount(5);
  await expect(tool.locator('.tool-moments [data-moment="ramadan"]')).toContainText("January 28, 2028");
  await expect(tool.locator('.tool-moments [data-moment="ramadan"]')).toContainText("November 18, 2027");
  await choose(tool.locator('input[value="privateLabel"]'));
  await expect(tool.locator(".tool-timeline li")).toHaveCount(6);
  await tool.locator("select").selectOption("shanghai");
  await expect(tool.locator('input[value="cape"]')).toBeChecked();
  await expect(tool.locator('[data-step="shipping"]')).toContainText("39–56 days");
  await choose(tool.locator('input[value="suez"]'));
  await expect(tool.locator('[data-step="shipping"]')).toContainText("24–40 days");
  await tool.getByLabel("Days at sea from your forwarder (optional)").fill("33");
  await expect(tool.locator('[data-step="shipping"]')).toContainText("33 days");
  await expect(page.locator(".port-table tbody tr")).toHaveCount(25);
});

test("My OLIVED: the public page opens the client login", async ({ page }) => {
  await page.goto("/en/my-olived");
  await expect(page.locator(".track-example li")).toHaveCount(5);
  await page.locator('.track-example a[href="/studio/login?to=orders"]').click();
  await expect(page).toHaveURL(/\/studio\/login\?to=orders/);
  await expect(page.locator('input[name="password"]')).toBeVisible();
});

test("scroll movement: the wheel glides, parts rise when they enter, and nothing moves for visitors who ask for less motion", async ({ page, browser }, info) => {
  await page.goto("/en", { waitUntil: "networkidle" });
  const below = page.locator("#quality .ux-head-main");
  // Before its turn a part is still there for search engines and printing.
  await expect(below).toHaveCSS("opacity", "1");
  if (info.project.name === "desktop") {
    await expect(page.locator("html")).toHaveClass(/lenis/);
    await page.mouse.move(700, 500);
    await page.mouse.wheel(0, 500);
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBeGreaterThan(480);
    // The page stays still behind the open search.
    await page.keyboard.press("Control+k");
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
    const y = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(500);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(3);
    await page.keyboard.press("Escape");
  }
  await below.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect.poll(() => below.evaluate((el) => el.getAnimations().length)).toBe(1);
  await expect.poll(() => below.evaluate((el) => el.getAnimations().length)).toBe(0);
  await expect(below).toHaveCSS("opacity", "1");

  // A fresh window: on a second visit the browser keeps prefetches open and "networkidle" never comes.
  const calm = await browser.newContext({ reducedMotion: "reduce" });
  const still = await calm.newPage();
  await still.goto("/en", { waitUntil: "networkidle" });
  await expect(still.locator("html")).not.toHaveClass(/lenis/);
  const part = still.locator("#quality .ux-head-main");
  await part.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await still.waitForTimeout(150);
  expect(await part.evaluate((el) => el.getAnimations().length)).toBe(0);
  await calm.close();
});

test("the dark mode stays after a change of language, a page, Back, the Studio, and in a second tab", async ({ page, context }, info) => {
  const root = page.locator("html");
  const setMode = async (at: Page, option: number) => {
    await at.locator(".theme-toggle").click();
    await at.locator(".theme-menu-list button").nth(option).click();
  };
  const switchTo = async (lang: string) => {
    // The page in the language before stays in the document, hidden.
    const desktop = info.project.name === "desktop";
    if (desktop) await page.locator("header .lang-summary").filter({ visible: true }).click();
    else await page.locator("header .mobile-toggle").filter({ visible: true }).click();
    await page.locator(`${desktop ? ".lang-dropdown" : "#mobile-nav-overlay"} .lang-link[hreflang="${lang}"]`).filter({ visible: true }).click();
    await expect(root).toHaveAttribute("lang", lang);
  };
  // The device is on light: only the visitor's own choice keeps the pages dark.
  await page.goto("/ja/quality");
  await setMode(page, 1);
  await expect(root).toHaveAttribute("data-theme", "dark");
  // Every frame the browser paints from here: none may be light.
  await page.evaluate(() => {
    const w = window as unknown as { notDark: number };
    w.notDark = 0;
    const look = () => { if (document.documentElement.dataset.theme !== "dark") w.notDark++; requestAnimationFrame(look); };
    look();
  });
  for (const lang of ["en", "ar", "ja"]) {
    await switchTo(lang);
    await expect(root).toHaveAttribute("data-theme", "dark");
  }
  await page.goBack();
  await expect(root).toHaveAttribute("lang", "ar");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.locator('footer a[href="/ar/contact"]').first().click();
  await expect(page).toHaveURL(/\/ar\/contact/);
  await expect(root).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => (window as unknown as { notDark: number }).notDark)).toBe(0);

  await page.goto("/studio/login");
  await expect(root).toHaveAttribute("data-theme", "dark");

  // A second tab: light chosen there is light here too, and stays so in another language.
  await page.goto("/en/quality");
  const second = awake(await context.newPage());
  await second.goto("/fr/quality");
  await expect(second.locator("html")).toHaveAttribute("data-theme", "dark");
  await setMode(second, 0);
  await expect(root).toHaveAttribute("data-theme", "light");
  await switchTo("fr");
  await expect(root).toHaveAttribute("data-theme", "light");
});

test("dates: the calendar speaks the language, works with the keyboard and stays on the screen", async ({ page }) => {
  await page.goto("/fr/contact?interest=bulk");
  const field = dateField(page, "requiredBy");
  await field.click();
  const pop = page.locator(".date-pop:popover-open");
  await expect(pop.locator(".date-cell").first()).toHaveText(/^janv/);
  const box = (await pop.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  // Escape closes it.
  await field.press("Escape");
  await expect(pop).toHaveCount(0);
  // Wherever the field stands on the screen, the whole calendar is seen.
  const height = page.viewportSize()!.height;
  for (const part of [0.15, 0.4, 0.5, 0.6, 0.9]) {
    await field.evaluate((el, y) => window.scrollBy({ top: el.getBoundingClientRect().top - y, behavior: "instant" }), height * part);
    await field.press("Enter");
    await expect(pop).toHaveCount(1);
    // The opening movement is over.
    await pop.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const at = (await pop.boundingBox())!;
    expect(at.y).toBeGreaterThanOrEqual(0);
    expect(at.y + at.height).toBeLessThanOrEqual(height);
    // A second press on the field closes it too.
    if (part === 0.15) await field.click();
    else await page.keyboard.press("Escape");
    await expect(pop).toHaveCount(0);
  }
  await field.focus();
  await page.keyboard.press("Enter");
  await expect(pop.locator(".date-cell:focus")).toHaveCount(1);
  await page.keyboard.press("PageDown");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(pop).toHaveCount(0);
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(/^\S+ \d{4}$/);
  await field.press("Enter");
  await pop.getByRole("button", { name: "Effacer" }).click();
  await expect(field).toHaveValue("");

  // A whole day: the month and the year are chosen from the title; past days cannot be.
  await page.goto("/en/tender");
  const day = page.locator(".date-field:has([name='offerBy']) .date-input");
  await pickDate(day, "2027-09-17");
  await expect(day).toHaveValue("September 17, 2027");
  await expect(page.locator('[name="offerBy"]')).toHaveValue("2027-09-17");
  // No plain date field of the browser is left on the website.
  await expect(page.locator('input[type="date"], input[type="month"]')).toHaveCount(0);
});

test("private label page: five steps in order, three ways to start, every country and its form", async ({ page }) => {
  await page.goto("/en/private-label");
  const main = page.locator("main").filter({ visible: true });
  const steps = main.locator("#start .pl-steps > li");
  await expect(steps).toHaveCount(5);
  const tops = await steps.evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().top)));
  // One row on a computer, one under the other on a phone.
  expect(new Set(tops).size).toBe(page.viewportSize()!.width > 1100 ? 1 : 5);
  await expect(main.locator("#formats .pl-packs > li")).toHaveCount(3);
  await expect(main.locator('#markets a[href^="/en/private-label/markets/"]')).toHaveCount(25);
  await expect(main.locator("#explore a")).toHaveCount(6);
  await expect(main.locator('#studio a[href="/en/private-label/logo-preview"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // "Submit your artwork" opens the form with the artwork already said.
  await main.locator("#start .pl-ways a").nth(1).click();
  await expect(main.locator("#quote select").filter({ has: page.locator('option[value="I already have artwork"]') })).toHaveValue("I already have artwork");
});
