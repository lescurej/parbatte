import { expect, test, type Page } from "@playwright/test";

async function dragLayer(
  page: Page,
  accessibleName: RegExp,
  deltaY: number,
): Promise<void> {
  const button = page.getByRole("button", { name: accessibleName });
  const box = await button.boundingBox();

  if (!box) {
    throw new Error(`Layer control ${accessibleName.source} is not visible.`);
  }

  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + deltaY, { steps: 8 });
  await page.mouse.up();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("parbatte-locale", "en");
    localStorage.setItem(
      "parbatte-map-layer-settings",
      JSON.stringify({
        vector: 1,
        satellite: 0,
        waterways: 1,
      }),
    );
    localStorage.removeItem("parbatte-map-view");
  });
});

async function openLayerDock(page: Page): Promise<void> {
  await page.getByRole("button", { name: /^Layers$/ }).click();
}

test("loads the map, layers, search, and navigation data", async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (error) => pageErrors.push(error));

  const waterwaysResponse = page.waitForResponse((response) =>
    response.url().includes("/data/waterways-tiles/overview/"),
  );

  await page.goto("/");

  const mapCanvas = page.locator(".maplibregl-canvas");
  await expect(mapCanvas).toBeVisible();
  await expect
    .poll(async () => {
      const box = await mapCanvas.boundingBox();
      return Boolean(box && box.width > 0 && box.height > 0);
    })
    .toBe(true);

  await openLayerDock(page);

  await expect(page.getByRole("button", { name: /^Vector$/ })).toHaveAttribute(
    "aria-valuenow",
    "100",
  );
  await expect(page.getByRole("button", { name: /^Satellite$/ })).toHaveAttribute(
    "aria-valuenow",
    "0",
  );

  await dragLayer(page, /^Satellite$/, -160);
  await expect(page.getByRole("button", { name: /^Satellite$/ })).toHaveAttribute(
    "aria-valuenow",
    "100",
  );

  await dragLayer(page, /^Vector$/, 160);
  await expect(page.getByRole("button", { name: /^Vector$/ })).toHaveAttribute(
    "aria-valuenow",
    "0",
  );

  expect((await waterwaysResponse).ok()).toBe(true);

  const lockSearchResponse = page.waitForResponse((response) =>
    response.url().endsWith("/data/locks-search.geojson"),
  );
  await page.getByRole("button", { name: /^List$/ }).click();
  expect((await lockSearchResponse).ok()).toBe(true);

  const facilitySearchResponse = page.waitForResponse((response) =>
    response.url().endsWith("/data/facilities-search.geojson"),
  );
  await page.getByRole("button", { name: /^Search$/ }).click();
  await expect(page.getByRole("dialog", { name: /^Search$/ })).toBeVisible();
  expect((await facilitySearchResponse).ok()).toBe(true);

  await page.getByRole("searchbox", { name: /City, street, lock/ }).fill("Accolay");
  await expect(page.getByRole("button", { name: "Accolay Lock" })).toBeVisible();
  expect(pageErrors).toEqual([]);
});
