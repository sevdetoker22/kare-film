import { expect, test } from "@playwright/test";
import { WATCHLIST_STORAGE_KEY } from "../lib/watchlist";

test("Listeme eklenen film sayfa yenilenince korunur", async ({ page }) => {
  await page.goto("/film/278");

  // Test, localStorage'a hazır veri yazmaz; filmi gerçek düğmeyle ekler.
  await page
    .getByRole("button", {
      name: "Esaretin Bedeli filmini listeme ekle",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Esaretin Bedeli filmini listemden çıkar",
      exact: true,
    }),
  ).toBeVisible();

  await page
    .getByRole("navigation", { name: "Ana menü" })
    .getByRole("link", { name: "Listem", exact: true })
    .click();
  await expect(page).toHaveURL(/\/listem$/);

  const savedMovie = page.getByRole("link", {
    name: "Esaretin Bedeli film detayları",
    exact: true,
  });
  await expect(savedMovie).toBeVisible();

  await page.reload();
  await expect(savedMovie).toBeVisible();
  await expect(savedMovie).toHaveCount(1);

  // evaluate içindeki kod tarayıcıda çalışır ve gerçek kaydı yalnızca okur.
  const storedMovies = await page.evaluate((key) => {
    return JSON.parse(window.localStorage.getItem(key) ?? "[]");
  }, WATCHLIST_STORAGE_KEY);

  expect(storedMovies).toEqual([
    expect.objectContaining({
      id: 278,
      title: "Esaretin Bedeli",
      watched: false,
    }),
  ]);
});
