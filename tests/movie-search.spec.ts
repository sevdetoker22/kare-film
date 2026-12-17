import { expect, test } from "@playwright/test";

test("Film araması doğru film detay sayfasını açar", async ({ page }) => {
  await page.goto("/ara");

  // Film adını kullanıcı gibi forma yazıp aramayı göndeririz.
  await page
    .getByRole("searchbox", { name: "Film adı", exact: true })
    .fill("shawshank");
  await page.getByRole("button", { name: "Film ara", exact: true }).click();
  await expect(page).toHaveURL(/\/ara\?q=shawshank$/);

  await page
    .getByRole("link", {
      name: "Esaretin Bedeli film detayları",
      exact: true,
    })
    .click();

  // Sadece bir detay sayfası değil, seçtiğimiz filmin açıldığını doğrularız.
  await expect(page).toHaveURL(/\/film\/278$/);
  await expect(
    page.getByRole("heading", {
      name: "Esaretin Bedeli",
      level: 1,
      exact: true,
    }),
  ).toBeVisible();
});
