import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { dashboard, mockWorkspace } from "./fixtures";

test("overview filters requests and reveals usage without sending mutations", async ({ page }, info) => {
  const mocks = await mockWorkspace(page);
  await page.goto("/?view=dashboard");
  const metrics = page.getByRole("region", { name: "Request metrics", exact: true });
  await expect(metrics).toContainText("1,248");
  await expect(metrics).toContainText("106");
  await expect(page.getByRole("region", { name: "Recent requests", exact: true })).toContainText("Explain safe AI workflows");
  const review = page.getByRole("button", { name: "Needs review", exact: true });
  await review.focus();
  await page.keyboard.press("Enter");
  await expect(review).toBeFocused();
  await expect(review).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("region", { name: "Requests to review", exact: true })).toContainText("Prompt injection detected");
  await expect(page.getByRole("region", { name: "Recent requests", exact: true })).toHaveCount(0);
  await mkdir("test-results/previews", { recursive: true });
  await page.locator(".gr-dash-table-panel").screenshot({ path: `test-results/previews/activity-${info.project.name}.png` });
  await page.getByRole("button", { name: "All requests", exact: true }).click();
  await expect(page.getByRole("region", { name: "Recent requests", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tokens by model", exact: true })).not.toBeVisible();
  await page.locator(".gr-dash-usage > summary").click();
  await expect(page.getByRole("heading", { name: "Tokens by model", exact: true })).toBeVisible();
  await page.getByText("View model data", { exact: true }).click();
  await expect(page.getByRole("region", { name: "Model token data" })).toContainText("305,000");
  const shortcuts = page.getByRole("navigation", { name: "Workspace shortcuts", exact: true });
  await expect(shortcuts.getByRole("link", { name: "Policies", exact: true })).toHaveAttribute("href", "?view=policy");
  await expect(shortcuts.getByRole("link", { name: "API keys", exact: true })).toHaveAttribute("href", "?view=keys");
  await expect(page.getByRole("link", { name: "Open playground", exact: true })).toHaveAttribute("href", "?view=chat");
  expect(mocks.requests.filter(request => request.method !== "GET")).toEqual([]);
  expect(mocks.unknown).toEqual([]);
});

test("period and refresh controls load real dashboard responses", async ({ page }) => {
  let reads = 0;
  const mocks = await mockWorkspace(page, { override: request => {
    if (!request.path.startsWith("/analytics/dashboard")) return;
    reads++;
    return { json: { ...dashboard, summary: { ...dashboard.summary, total_requests: reads * 2000 } } };
  } });
  await page.goto("/?view=dashboard");
  const metrics = page.getByRole("region", { name: "Request metrics", exact: true });
  await expect(metrics).toContainText("2,000");
  await page.getByLabel("Activity period").selectOption("30");
  await expect(metrics).toContainText("4,000");
  expect(mocks.requests.filter(request => request.path.startsWith("/analytics/dashboard")).at(-1)?.path).toBe("/analytics/dashboard?days=30");
  await page.getByRole("button", { name: "Refresh", exact: true }).click();
  await expect(metrics).toContainText("6,000");
  expect(mocks.requests.filter(request => request.path.startsWith("/analytics/dashboard")).at(-1)?.path).toBe("/analytics/dashboard?days=30");
  await page.getByText("View chart data", { exact: true }).click();
  await expect(page.getByRole("region", { name: "Traffic chart data" })).toContainText("110");
  expect(mocks.unknown).toEqual([]);
});

test("empty periods show zero counts and useful next actions", async ({ page }) => {
  const mocks = await mockWorkspace(page, { empty: true });
  await page.goto("/?view=dashboard");
  await expect(page.getByRole("region", { name: "Request metrics", exact: true })).toContainText("0 delivered");
  await expect(page.getByRole("heading", { name: "No requests in this period", exact: true })).toHaveCount(2);
  await page.getByRole("button", { name: "Needs review", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Nothing to review in this period", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open playground", exact: true })).toBeVisible();
  expect(mocks.unknown).toEqual([]);
});

test("the sign-in introduction can be completed without waiting", async ({ page }, info) => {
  const requests: string[] = [];
  await page.route("**/*", async route => {
    const url = new URL(route.request().url());
    if (/posthog|sentry/i.test(url.hostname)) return route.abort();
    if (/^\/auth(\/|$)/.test(url.pathname)) {
      requests.push(route.request().method() + " " + url.pathname);
      return route.fulfill({ status: 200, json: {} });
    }
    return route.continue();
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const preview = page.getByRole("region", { name: "About LLM Guardrail", exact: true });
  await preview.getByRole("button", { name: "Show full introduction" }).click();
  await expect(preview.locator(".gr-auth-stream")).toContainText("see why it was allowed or blocked.");
  await expect(preview.getByRole("button", { name: /Replay/ })).toHaveCount(0);
  expect(await preview.evaluate(element => element.getAnimations({ subtree: true }).filter(animation => animation.playState === "running").length)).toBe(0);
  await mkdir("test-results/previews", { recursive: true });
  await page.screenshot({ path: `test-results/previews/sign-in-${info.project.name}.png`, fullPage: true });
  expect(requests).toEqual([]);
});

const viewports = [
  { width: 920, height: 800, zoom: 1 },
  { width: 900, height: 700, zoom: 1 },
  { width: 812, height: 375, zoom: 1 },
  { width: 375, height: 812, zoom: 1.25 },
];

test("the sign-in conversation fits narrow, landscape, and enlarged layouts", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Custom viewports are covered once.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.evaluate(zoom => { document.documentElement.style.zoom = String(zoom); }, viewport.zoom);
    const preview = page.getByRole("region", { name: "About LLM Guardrail", exact: true });
    await expect(preview).toBeVisible();
    await expect(page.getByLabel("Email address", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const button of await page.locator(".gr-auth-form-shell button:visible").all()) {
      await button.scrollIntoViewIfNeeded();
      const bounds = await button.boundingBox();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width);
      expect(bounds!.height).toBeGreaterThanOrEqual(44);
    }
  }
});

for (const viewport of viewports) {
  test(`the overview fits at ${viewport.width}x${viewport.height}${viewport.zoom > 1 ? " with enlarged text" : ""}`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop", "Custom viewports are covered once through the desktop project.");
    const mocks = await mockWorkspace(page);
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?view=dashboard");
    if (viewport.zoom > 1) await page.evaluate(zoom => { document.documentElement.style.zoom = String(zoom); }, viewport.zoom);
    await expect(page.getByRole("region", { name: "Request metrics", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const main = page.getByRole("main");
    expect(await main.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    for (const button of await page.locator(".gr-dashboard button").all()) {
      await button.scrollIntoViewIfNeeded();
      await expect(button).toBeVisible();
      const bounds = await button.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width);
    }
    await mkdir("test-results/previews", { recursive: true });
    await page.screenshot({ path: `test-results/previews/overview-${viewport.width}x${viewport.height}.png` });
    expect(mocks.unknown).toEqual([]);
  });
}
