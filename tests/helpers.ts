import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

export async function waitForApp(page: Page) {
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("heading", { name: "C-137 Arena" })).toBeVisible();
}

export async function createDemoTeam(page: Page, teamName = "Equipe Teste", member = "Jogador") {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await waitForApp(page);

  await page.getByRole("button", { name: /Modo demo C-137/i }).click();

  // Ensure React handlers are active
  await page.getByRole("button", { name: "Preencher exemplo" }).click();
  await expect(page.getByText("Portal Crew")).toBeVisible();

  await page.getByRole("textbox", { name: "Nome da equipe" }).fill(teamName);
  await page.getByRole("textbox", { name: "Integrante 1" }).fill(member);
  await page.getByRole("button", { name: /Criar equipe e entrar/i }).click();

  await expect(page).toHaveURL(/\/lab/, { timeout: 20_000 });
  await dismissIntro(page);
}

export async function dismissIntro(page: Page) {
  const dialog = page.getByRole("dialog");
  if (!(await dialog.isVisible({ timeout: 3000 }).catch(() => false))) return;

  for (let i = 0; i < 4; i++) {
    const finish = page.getByRole("button", { name: "Começar!" });
    if (await finish.isVisible()) {
      await finish.click();
      return;
    }
    const next = page.getByRole("button", { name: "Próximo" });
    if (await next.isVisible()) await next.click();
  }
}
