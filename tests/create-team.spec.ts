import { test, expect } from "@playwright/test";
import { createDemoTeam } from "./helpers";

test("entrar no modo demo e criar equipe", async ({ page }) => {
  await createDemoTeam(page, "Equipe Teste", "Jogador 1");

  await expect(page.getByRole("main").getByText("Equipe Teste", { exact: true })).toBeVisible();
  await expect(page.getByText("Modo demo ativo").first()).toBeVisible();
  await expect(page.getByText("C-137").first()).toBeVisible();
});
