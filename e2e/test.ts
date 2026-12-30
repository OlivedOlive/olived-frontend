import { expect, test as base, type Locator, type Page } from "@playwright/test";

/**
 * Every page opened with `goto` or `reload` is also awake: React has taken over its buttons and
 * fields. Safari shows a page a little earlier than that, and a test taps faster than any visitor.
 */
export function awake(page: Page) {
  const ready = () => page.waitForFunction(() => {
    const parts = [...document.querySelectorAll("header button, main button, main input, main select, main textarea")];
    return parts.every((part) => Object.keys(part).some((key) => key.startsWith("__reactProps")));
  }, null, { timeout: 5000 }).catch(() => {});
  const open = page.goto.bind(page);
  const again = page.reload.bind(page);
  page.goto = async (url, options) => {
    const answer = await open(url, options);
    await ready();
    return answer;
  };
  page.reload = async (options) => {
    const answer = await again(options);
    await ready();
    return answer;
  };
  return page;
}

/** Chooses an option as a visitor does, by its label: the round button itself is hidden behind it. */
export const choose = async (option: Locator) => {
  await option.locator("xpath=ancestor::label").click();
  await expect(option).toBeChecked();
};

/** A logo as most clients have it: a green ring on a white square, as a PNG file. */
export async function logoFile(page: Page, background: "plain" | "photo" = "plain") {
  const data = await page.evaluate((kind) => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 240, height: 240 });
    const ctx = canvas.getContext("2d")!;
    for (let x = 0; x < 240; x += 8) for (let y = 0; y < 240; y += 8) {
      ctx.fillStyle = kind === "plain" ? "#ffffff" : `hsl(${(x * 7 + y * 13) % 360} 80% ${30 + ((x + y) % 50)}%)`;
      ctx.fillRect(x, y, 8, 8);
    }
    ctx.strokeStyle = "#1f5130";
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.arc(120, 120, 70, 0, 7);
    ctx.stroke();
    return canvas.toDataURL("image/png").split(",")[1]!;
  }, background);
  return { name: "logo.png", mimeType: "image/png", buffer: Buffer.from(data, "base64") };
}

/** The tests' own `test`: its page is always awake. */
export const test = base.extend({
  page: async ({ page }, provide) => {
    await provide(awake(page));
  },
});

export { expect, type Page } from "@playwright/test";

/** Chooses "2027-03" or "2027-03-15" in the calendar of a date field (components/DateField.tsx). */
export async function pickDate(field: Locator, value: string) {
  await field.click();
  const pop = field.page().locator(".date-pop:popover-open");
  if (value.length > 7) await pop.locator("button.date-title").click();
  const grid = pop.locator(".date-grid[data-year]");
  for (let i = 0; i < 20; i++) {
    const year = Number(await grid.getAttribute("data-year"));
    const wanted = Number(value.slice(0, 4));
    if (year === wanted) break;
    await pop.locator(year < wanted ? ".date-step.is-next" : ".date-step:not(.is-next)").click();
  }
  await pop.locator(`[data-date="${value.slice(0, 7)}"]`).click();
  if (value.length > 7) await pop.locator(`[data-date="${value}"]`).click();
  await expect(pop).toHaveCount(0);
}
