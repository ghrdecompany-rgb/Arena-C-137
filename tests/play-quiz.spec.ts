import { test, expect } from "@playwright/test";
import { createDemoTeam } from "./helpers";

test("jogar quiz e ganhar pontos", async ({ page }) => {
  await createDemoTeam(page, "Quiz Team", "Player");

  await page.getByRole("link", { name: "Arena", exact: true }).click();
  await page.getByRole("button", { name: /Quiz Relâmpago/i }).click();
  await expect(page).toHaveURL(/\/match/);

  await page.getByRole("button", { name: /Iniciar quiz/i }).click();

  for (let i = 0; i < 5; i++) {
    const answers = page
      .locator("div.glass.rounded-2xl")
      .last()
      .locator("button")
      .filter({ hasNotText: /Próxima|Finalizar/i });
    await answers.first().click();
    const next = page.getByRole("button", { name: /Próxima pergunta|Finalizar/i });
    if (await next.isVisible({ timeout: 3000 })) await next.click();
  }

  await page.getByRole("button", { name: /Ver ranking/i }).click();
  await expect(page).toHaveURL(/\/ranking/);
  await expect(page.getByRole("main").getByText("Quiz Team", { exact: true })).toBeVisible();
});
