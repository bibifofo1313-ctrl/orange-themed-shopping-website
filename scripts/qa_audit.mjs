import { chromium } from "playwright";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:4176/";

async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1600 } });
  page.setDefaultTimeout(10000);

  const consoleMessages = [];
  page.on("console", (message) => {
    if (message.type() !== "debug") {
      consoleMessages.push({ type: message.type(), text: message.text() });
    }
  });
  page.on("pageerror", (error) => {
    consoleMessages.push({ type: "pageerror", text: error.message });
  });

  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1200);

  const checks = [];

  async function capture(label, action, inspect) {
    const beforeMarkup = await page.locator("body").innerHTML();
    await action();
    await page.waitForTimeout(350);
    const afterMarkup = await page.locator("body").innerHTML();
    const data = inspect ? await inspect() : {};
    checks.push({
      label,
      domChanged: beforeMarkup !== afterMarkup,
      ...data,
    });
  }

  await capture(
    "header favorites empty",
    () => page.locator(".header-actions .icon-button").nth(0).click(),
    async () => ({
      openDrawerCount: await page.locator(".drawer--open").count(),
      emptyStateCount: await page.locator(".drawer--open .drawer__empty").count(),
    }),
  );
  await page.locator(".drawer--open .drawer__header .icon-button").click();

  await page.locator(".product-card").first().hover();
  await capture(
    "product favorite",
    () => page.locator(".product-card").first().locator(".favorite-button").click(),
    async () => ({
      activeFavorites: await page.locator(".favorite-button--active").count(),
      toastCount: await page.locator(".status-toast").count(),
    }),
  );

  await capture(
    "header favorites with item",
    () => page.locator(".header-actions .icon-button").nth(0).click(),
    async () => ({
      favoriteItems: await page.locator(".favorite-item").count(),
      primaryActions: await page.locator(".favorite-item__actions .button--primary").count(),
    }),
  );

  await capture(
    "favorite item to cart",
    () => page.locator(".favorite-item__actions .button--primary").first().click(),
    async () => ({
      cartItems: await page.locator(".drawer--open .cart-item").count(),
      checkoutButtons: await page.locator(".drawer--open .drawer__summary .button--primary").count(),
    }),
  );

  await capture(
    "checkout request",
    () => page.locator(".drawer--open .drawer__summary .button--primary").click(),
    async () => ({
      infoModalCount: await page.locator(".info-modal").count(),
      infoSummaryCount: await page.locator(".info-summary strong").count(),
      remainingCartItems: await page.locator(".cart-item").count(),
    }),
  );
  await page.locator(".info-modal .icon-button").click();

  await page.locator("#newsletter-email").fill("qa@example.com");
  await capture(
    "newsletter submit",
    () => page.locator("form.newsletter button[type='submit']").click(),
    async () => ({
      newsletterStatusLength: (await page.locator(".newsletter__status").textContent()).length,
      toastCount: await page.locator(".status-toast").count(),
    }),
  );

  await capture(
    "privacy modal",
    () => page.locator(".footer-link-button").first().click(),
    async () => ({
      infoModalCount: await page.locator(".info-modal").count(),
      legalSections: await page.locator(".info-section").count(),
    }),
  );
  await page.locator(".info-modal .icon-button").click();

  await capture(
    "sell guide",
    () => page.locator(".sell-state__actions .button--secondary").click(),
    async () => ({
      infoModalCount: await page.locator(".info-modal").count(),
      guideCards: await page.locator(".info-grid .filters-card").count(),
    }),
  );

  await page.screenshot({ path: "output/playwright/final-desktop.png", fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "output/playwright/final-mobile.png", fullPage: true });

  const summary = {
    title: await page.title(),
    consoleMessages,
    checks,
  };

  console.log(JSON.stringify(summary, null, 2));
  await browser.close();
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
