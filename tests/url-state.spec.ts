import { expect, test } from "@playwright/test";

test("Doğrudan açılan URL türü, sıralamayı ve ikinci sayfayı seçer", async ({
  page,
}) => {
  // Filtrelere tıklamadan, seçimleri taşıyan adresi doğrudan açarız.
  await page.goto("/?tur=878&sirala=puan&sayfa=2");

  const genre = page.getByRole("combobox", { name: "Film türü", exact: true });
  await expect(genre).toBeEnabled();
  await expect(genre).toHaveValue("878");
  await expect(
    page.getByRole("combobox", { name: "Sıralama", exact: true }),
  ).toHaveValue("puan");

  // Hem üstteki sayfa bilgisini hem de seçili sayfalama bağlantısını kontrol ederiz.
  await expect(page.locator(".collection-meta:visible")).toContainText(
    /Sayfa\s+2\s*\/\s*\d+/,
  );
  await expect(
    page.getByRole("link", { name: "2. sayfa", exact: true }),
  ).toHaveAttribute("aria-current", "page");
});
