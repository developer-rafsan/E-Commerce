import { expect, test } from "@playwright/test";

import { safeInternalRedirect } from "../lib/safe-redirect";

const card = '[data-component="product-card"]';
const category = '[data-component="category-rail"]';

test("login return paths stay on the local site", () => {
  expect(safeInternalRedirect("/admin")).toBe("/admin");
  expect(safeInternalRedirect("/admin?tab=inventory")).toBe("/admin?tab=inventory");
  expect(safeInternalRedirect("https://example.com/admin")).toBe("/profile");
  expect(safeInternalRedirect("//example.com/admin")).toBe("/profile");
});

for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440]) {
  test(`responsive storefront at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    const cspViolations: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error" && /content security policy|refused to (?:load|execute)/i.test(message.text())) cspViolations.push(message.text());
    });
    for (const route of ["/", "/shop", "/categories", "/categories/beauty-care", "/product/minimal-table-lamp", "/profile", "/cart", "/favorites", "/checkout", "/brands", "/brands/NOVA%20Home", "/delivery-returns", "/privacy", "/terms"]) {
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status(), route).toBe(200);
      await expect(page.locator("main")).toBeVisible();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), { message: route }).toBe(true);
    }
    expect(errors).toEqual([]);
    expect(cspViolations).toEqual([]);
  });
}

test("security headers, nonce CSP, and crawler exclusion", async ({ request }) => {
  const first = await request.get("/shop");
  const second = await request.get("/shop");
  const headers = first.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["strict-transport-security"]).toContain("max-age=31536000");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  const nonce = headers["content-security-policy"].match(/nonce-([^' ]+)/)?.[1];
  const secondNonce = second.headers()["content-security-policy"].match(/nonce-([^' ]+)/)?.[1];
  expect(nonce).toBeTruthy();
  expect(secondNonce).toBeTruthy();
  expect(secondNonce).not.toBe(nonce);
  expect(await first.text()).toContain(`nonce="${nonce}"`);
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain("Disallow: /profile");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain("/product/minimal-table-lamp");
  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(await health.json()).toEqual({ status: "ok" });
  expect(health.headers()["cache-control"]).toBe("no-store");
});

test("login explains when an email is already linked to another provider", async ({ page }) => {
  await page.goto("/login?error=OAuthAccountNotLinked");
  await expect(page.locator('p[role="alert"]')).toContainText("এই ইমেইলে আগে অন্যভাবে অ্যাকাউন্ট তৈরি হয়েছে");
});

test("login explains when the OAuth provider is unavailable", async ({ page }) => {
  await page.goto("/login?error=Configuration");
  await expect(page.locator('p[role="alert"]')).toContainText("Google লগইন সংযোগ করা যাচ্ছে না");
});

test("home sliders and shopping flow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const categorySlider = page.locator(category + " .swiper");
  await expect(categorySlider).toHaveClass(/swiper-initialized/);
  await categorySlider.locator(".swiper-pagination-bullet").nth(1).click();
  await expect(categorySlider.locator(".swiper-pagination-bullet-active")).toHaveCount(1);
  await expect(categorySlider.locator(".swiper-pagination-bullet").nth(1)).toHaveClass(/swiper-pagination-bullet-active/);
  const popular = page.locator('[data-component="product-rail"]');
  await expect(popular.locator(".swiper")).toHaveClass(/swiper-initialized/);
  await popular.getByRole("button", { name: "পরের পণ্য" }).click();
  await expect(popular.locator(".swiper-pagination-bullet").nth(1)).toHaveClass(/swiper-pagination-bullet-active/);
  const discover = page.locator('[data-component="discover-rail"]');
  await discover.getByRole("button", { name: "পরের সংগ্রহ" }).click();
  await expect(discover.locator(".swiper-pagination-bullet").nth(1)).toHaveClass(/swiper-pagination-bullet-active/);
  await expect(page.locator('[data-component="home-hero"] .swiper')).toHaveClass(/swiper-initialized/);

  await page.goto("/shop");
  const first = page.locator(card).first();
  await first.getByRole("button", { name: /কার্টে যোগ করুন/ }).click();
  const cart = page.locator('[data-component="site-header__cart"]');
  await expect(cart).toHaveAttribute("aria-label", /1 টি পণ্য/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await first.locator('[data-component="product-card__favorite"]').click();
  await expect(first.locator('[data-component="product-card__favorite"]')).toHaveAttribute("aria-pressed", "true");
  await cart.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.goto("/profile");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('[data-component="profile-page"]')).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "SUMU SHOP-এ লগইন" })).toBeVisible();
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login\?callbackUrl=/);
  await page.goto("/favorites");
  await expect(page.locator(card)).toHaveCount(1);

  await page.goto("/shop");
  const search = page.getByRole("searchbox");
  await search.fill("কিচেন");
  await search.press("Enter");
  await expect(page).toHaveURL(/q=/);
  await expect(page.locator(card)).not.toHaveCount(0);
  const orderLink = page.locator(card).first().getByRole("link", { name: "অর্ডার করুন" });
  const orderHref = await orderLink.getAttribute("href");
  const orderedProductId = orderHref ? new URL(orderHref, page.url()).searchParams.get("product") : null;
  expect(orderedProductId).toBeTruthy();
  await orderLink.click();
  await expect(page).toHaveURL(/checkout\?product=/);
  const cartBeforeOrder = await page.evaluate(() => localStorage.getItem("sumu-cart-v1"));
  await page.locator('input[name="name"]').fill("Demo Customer");
  await page.locator('input[name="email"]').fill("checkout@example.invalid");
  await page.locator('input[name="phone"]').fill("01700000000");
  await page.locator('input[name="district"]').fill("Dhaka");
  await page.locator('input[name="area"]').fill("Mirpur");
  await page.locator('textarea[name="address"]').fill("Demo address, Mirpur");
  await page.getByRole("button", { name: "অর্ডার করুন", exact: true }).click();
  await expect(page.getByRole("heading", { name: "অর্ডার নেওয়া হয়েছে" })).toBeVisible();
  await page.goto("/cart");
  const cartAfterOrder = await page.evaluate(() => JSON.parse(localStorage.getItem("sumu-cart-v1") ?? "{}")) as Record<string, number>;
  expect(orderedProductId).not.toBeNull();
  expect(cartAfterOrder).not.toHaveProperty(orderedProductId!);
  expect(cartBeforeOrder).not.toBe("{}");
});
