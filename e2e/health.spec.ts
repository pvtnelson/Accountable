import { expect, test } from "@playwright/test";

test("the app loads and reaches the backend, with no console errors", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") problems.push(m.text());
  });
  page.on("pageerror", (e) => problems.push(e.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Accountable" })).toBeVisible();
  await expect(page.getByText("Backend status: ok")).toBeVisible();
  expect(problems).toEqual([]);
});
