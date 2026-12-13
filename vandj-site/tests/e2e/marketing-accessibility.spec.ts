import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const path of ["/subscribe", "/preferences"]) {
  test(`${path} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("main h1")).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.filter((item) => ["critical", "serious"].includes(item.impact || ""))).toEqual([]);
  });

  test(`${path} reflows at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(320);
  });
}

test("marketing channel choices are unchecked and keyboard reachable", async ({ page }) => {
  await page.goto("/subscribe");
  const sms = page.getByRole("checkbox", { name: /text messages/i });
  const email = page.getByRole("checkbox", { name: /emails from/i });
  await expect(sms).not.toBeChecked();
  await expect(email).not.toBeChecked();
  await sms.focus();
  await page.keyboard.press("Space");
  await expect(sms).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Privacy Policy" }).first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Messaging Terms", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(email).toBeFocused();
});

test("mailing-list dialog is dismissible and preserves explicit consent", async ({ page }) => {
  await page.goto("/?marketingPopup=1");
  const dialog = page.getByRole("dialog", { name: /get practical web and hosting tips/i });
  await expect(dialog).toBeVisible();
  const emailConsent = dialog.getByRole("checkbox", { name: /receive promotional and service-related emails/i });
  await expect(emailConsent).not.toBeChecked();
  await expect(dialog.getByRole("button", { name: /subscribe by email/i })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  const saved = await page.evaluate(() => localStorage.getItem("vj-marketing-popup-v1"));
  expect(saved).toContain("dismissed");
});

test("mailing-list dialog has no serious accessibility violations", async ({ page }) => {
  await page.goto("/?marketingPopup=1");
  await expect(page.getByRole("dialog")).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(results.violations.filter((item) => ["critical", "serious"].includes(item.impact || ""))).toEqual([]);
});
