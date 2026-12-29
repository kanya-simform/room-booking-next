import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ADMIN, TIME_ZONE, USER } from "./settings";

const ROOM = "Falcon";
const TITLE = "Sprint planning";

const tomorrow = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(
  new Date(Date.now() + 24 * 60 * 60 * 1000),
);

async function signIn(page: Page, account: { email: string; password: string }) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).exclude(".rbc-calendar").analyze();
  const serious = violations.filter(({ impact }) => impact === "serious" || impact === "critical");
  expect(serious.map(({ id, nodes }) => `${id}: ${nodes[0]?.target}`)).toEqual([]);
}

async function bookSlot(page: Page, start: string, end: string) {
  await page.getByLabel("Meeting title").fill(TITLE);
  await page.getByLabel("Starts").fill(start);
  await page.getByLabel("Ends").fill(end);
  await page.getByRole("button", { name: "Book room" }).click();
}

test("admin sets up a room and a user, who books and cancels", async ({ page, browser }) => {
  await page.goto("/login");
  await expectAccessible(page);

  await signIn(page, ADMIN);
  await expect(page).toHaveURL(/\/admin\/rooms/);

  await page.getByRole("button", { name: "Add room" }).click();
  const roomDialog = page.getByRole("dialog");
  await roomDialog.getByLabel("Room name").fill(ROOM);
  await roomDialog.getByLabel("Location").fill("Floor 8");
  await roomDialog.getByLabel("Capacity").fill("6");
  await roomDialog.getByRole("button", { name: "Add room" }).click();
  await expect(page.getByRole("heading", { name: ROOM })).toBeVisible();
  await expectAccessible(page);

  await page.goto("/admin/users");
  await page.getByRole("button", { name: "Add user" }).click();
  const userDialog = page.getByRole("dialog");
  await userDialog.getByLabel("Name").fill(USER.name);
  await userDialog.getByLabel("Email").fill(USER.email);
  await userDialog.getByLabel("Password", { exact: true }).fill(USER.password);
  await userDialog.getByRole("button", { name: "Add user" }).click();
  await expect(page.getByText(USER.email)).toBeVisible();
  await expectAccessible(page);

  const userContext = await browser.newContext();
  const userPage = await userContext.newPage();
  await signIn(userPage, USER);
  await expect(userPage).toHaveURL(/\/rooms/);

  await userPage.getByRole("link", { name: "View schedule and book" }).click();
  await userPage.getByLabel("Date", { exact: true }).fill(tomorrow);
  await expect(userPage).toHaveURL(new RegExp(`date=${tomorrow}`));
  await bookSlot(userPage, "10:00", "11:00");
  await expect(userPage.getByText("Room booked")).toBeVisible();
  await expectAccessible(userPage);

  await bookSlot(userPage, "10:30", "11:30");
  await expect(userPage.getByText("Room already booked for this time")).toBeVisible();

  await userPage.goto("/admin/users");
  await expect(userPage).toHaveURL(/\/rooms$/);

  await userContext.clearCookies({ name: "access_token" });
  await userPage.goto(`/my-bookings?date=${tomorrow}&view=day`);
  await expect(userPage.getByRole("heading", { name: "My bookings" })).toBeVisible();
  await expectAccessible(userPage);

  const event = userPage.locator(".rbc-event");
  await event.focus();
  await userPage.keyboard.press("Enter");
  await userPage.getByRole("button", { name: "Cancel booking" }).click();
  await userPage.getByRole("button", { name: "Yes, cancel this booking" }).click();
  await expect(event).toHaveCount(0);

  await page.goto("/admin/users");
  await page.getByRole("button", { name: `Deactivate ${USER.name}` }).click();
  await page.getByRole("button", { name: "Deactivate user" }).click();
  await expect(page.getByRole("button", { name: "Reactivate" })).toBeVisible();

  await userPage.goto("/rooms");
  await expect(userPage).toHaveURL(/\/login/);
  await userContext.close();
});
