import { expect, test, type Page } from "@playwright/test";
import rateCard from "../../content/rate-card.snapshot.json";

const forbidden = /\[\[|sample project|concept layout|lorem|team member name|\btodo\b|placeholder|reserved for/i;

test.beforeEach(async ({ page }) => {
  await page.route("**/api/public/estimator", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(rateCard),
  }));
});

async function routesFromSitemap(page: Page) {
  const response = await page.request.get("/sitemap.xml");
  expect(response.ok()).toBeTruthy();
  const xml = await response.text();
  const routes = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  return [...new Set([...routes, "/nope"])];
}

test("every route loads its Next.js assets without browser or CSP errors", async ({ page }) => {
  const browserErrors: string[] = [];
  const failedAssets: string[] = [];
  page.on("console", (message) => {
    const text = message.text();
    if (message.type() === "error" && !text.startsWith("Failed to load resource:")) browserErrors.push(text);
  });
  page.on("pageerror", (error) => browserErrors.push(error.message));
  page.on("response", (response) => {
    if (response.url().includes("/_next/") && response.status() >= 400) {
      failedAssets.push(`${response.status()} ${response.url()}`);
    }
  });

  for (const route of await routesFromSitemap(page)) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await expect(page.locator('link[rel="stylesheet"][href*="/_next/"]').first(), `missing compiled CSS on ${route}`).toHaveCount(1);
  }

  expect(failedAssets, "failed Next.js CSS/JS assets").toEqual([]);
  expect(browserErrors, "browser console, runtime, or CSP errors").toEqual([]);
});

test("every public route is free of placeholder copy", async ({ page }) => {
  for (const route of await routesFromSitemap(page)) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    const visibleText = await page.locator("body").innerText();
    expect(visibleText, `forbidden copy on ${route}`).not.toMatch(forbidden);
  }
});

test("every public route fits a 375px viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const route of await routesFromSitemap(page)) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => [...document.styleSheets].every((sheet) => !sheet.href || sheet.cssRules.length >= 0));
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, `horizontal overflow on ${route}`).toBeLessThanOrEqual(375);
  }
});

test("every page heading stays within three lines at 1440px", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  for (const route of await routesFromSitemap(page)) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    const heading = page.locator("h1").first();
    await expect(heading, `missing h1 on ${route}`).toBeVisible();
    const metrics = await heading.evaluate((element) => {
      const style = getComputedStyle(element);
      const lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.2;
      return { height: element.getBoundingClientRect().height, lineHeight };
    });
    expect(metrics.height / metrics.lineHeight, `h1 exceeds three lines on ${route}`).toBeLessThanOrEqual(3.05);
  }
});

test("calculator completes and submits a lead", async ({ page }) => {
  await page.route("**/api/lead", (route) => route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ ok: true, id: 1 }) }));
  await page.goto("/pricing-calculator");
  await page.getByRole("button", { name: /^marketing website/i }).click();
  await page.getByRole("button", { name: "Choose features" }).click();
  await page.getByRole("button", { name: "Pick a timeline" }).click();
  await page.getByRole("button", { name: "See my estimate" }).click();
  await page.getByLabel("Your name").fill("Jordan Client");
  await page.getByLabel("Email").fill("jordan@example.com");
  await page.getByLabel("Project name").fill("Website refresh");
  const response = page.waitForResponse((res) => res.url().includes("/api/lead") && res.request().method() === "POST");
  await page.getByRole("button", { name: /send me my detailed quote/i }).click();
  expect((await response).status()).toBe(201);
  await expect(page.getByText(/estimate is on its way/i)).toBeVisible();
});

test("hosting and partner links keep their required attributes", async ({ page }) => {
  await page.goto("/hosting");
  const orderLinks = page.locator('a[href*="vandjwebdesign.net/order/"]');
  expect(await orderLinks.count()).toBeGreaterThan(0);
  for (const link of await orderLinks.all()) {
    await expect(link).toHaveAttribute("href", /^https:\/\/vandjwebdesign\.net\/order\/\?s_l=en&s_id=265929&plan=\d+(?:&period=\d+)?$/);
  }
  const partnerLinks = page.locator("a[data-partner-link]");
  await expect(partnerLinks).toHaveCount(3);
  for (const link of await partnerLinks.all()) {
    await expect(link).toHaveAttribute("rel", /sponsored/);
  }
  await expect(page.locator('a[data-partner-link="interserver"]')).toHaveAttribute("href", "https://www.interserver.net/r/1084533");
  await expect(page.locator('a[data-partner-link="railway"]')).toHaveAttribute("href", "https://railway.com?referralCode=l7Mu7t");
});

test("Cal.com booking buttons use the public event embed without exposing credentials", async ({ page }) => {
  await page.route("https://app.cal.com/embed/embed.js", (route) => route.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
  for (const route of ["/contact", "/get-a-quote"]) {
    await page.goto(route);
    const button = page.getByRole("button", { name: "Book a free 30-minute call" });
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute("data-cal-link", "vandjwebdesign/30min");
    await expect(button).toHaveAttribute("data-cal-namespace", "30min");
  }
});

test("assistant opens accessibly and only linkifies approved destinations", async ({ page }) => {
  await page.route("**/api/assistant", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({
      reply: "Read [our hosting guide](/hosting). Ignore [this unsafe link](https://example.com/steal).",
      actions: [],
    }),
  }));
  await page.goto("/");
  await page.getByRole("button", { name: "Ask us" }).click();
  const dialog = page.getByRole("dialog", { name: "V and J assistant" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("textbox", { name: "Message", exact: true }).fill("Tell me about hosting");
  await dialog.getByRole("button", { name: "Send message" }).click();
  await expect(dialog.getByRole("link", { name: "our hosting guide" })).toHaveAttribute("href", "/hosting");
  await expect(dialog.locator('a[href="https://example.com/steal"]')).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Ask us" })).toBeFocused();
});

test("root hydration tolerates browser-extension mutations", async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on("console", (message) => {
    const text = message.text();
    if (/hydration|did not match|expected server html|extra attributes/i.test(text)) hydrationErrors.push(text);
  });
  page.on("pageerror", (error) => {
    if (/hydration|did not match|expected server html/i.test(error.message)) hydrationErrors.push(error.message);
  });
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (!document.body || document.body.dataset.extensionProbe) return;
      document.body.dataset.extensionProbe = "true";
      document.body.setAttribute("data-new-gr-c-s-check-loaded", "14.0.0");
      document.body.setAttribute("data-gr-ext-installed", "");
      document.documentElement.setAttribute("data-password-manager-active", "true");
      const injected = document.createElement("grammarly-desktop-integration");
      injected.setAttribute("data-extension-probe", "true");
      document.body.appendChild(injected);
    });
    observer.observe(document, { childList: true, subtree: true });
  });

  for (const route of ["/", "/services", "/hosting", "/pricing-calculator", "/portfolio", "/about", "/contact", "/nope"]) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).toHaveAttribute("data-extension-probe", "true");
    await expect(page.locator("main")).toBeVisible();
  }
  expect(hydrationErrors, "hydration errors caused by simulated extensions").toEqual([]);
});
