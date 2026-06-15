import { test, expect } from "@playwright/test";
import { createDemoTeam } from "./helpers";

test("ranking, editar equipe e persistir após reload", async ({ page }) => {
  await createDemoTeam(page, "Rank Team", "Capitao");

  await page.getByRole("link", { name: "Ranking", exact: true }).click();
  await expect(page.getByText("Ranking da Dimensão")).toBeVisible();
  await expect(page.getByRole("main").getByText("Rank Team", { exact: true })).toBeVisible();
  await expect(page.getByText("Sua equipe").first()).toBeVisible();

  await page.getByRole("button", { name: /Editar equipe/i }).click();
  await page.locator('input[value="Rank Team"]').fill("Rank Team Editada");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(
    page.getByRole("main").getByText("Rank Team Editada", { exact: true }),
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("main").getByText("Rank Team Editada", { exact: true }),
  ).toBeVisible();
});

test("resetar demo limpa e volta à entrada", async ({ page }) => {
  await createDemoTeam(page);

  page.on("dialog", (d) => d.accept());
  await page.getByTitle("Sair").click();
  await expect(page).toHaveURL("/");
});
