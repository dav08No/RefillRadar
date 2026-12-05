// End-to-End-Test im echten Browser. Voraussetzung: `npm run dev` läuft und ein leeres Testkonto existiert.
// E2E_EMAIL=... E2E_PASSWORD=... npm run e2e
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = process.env.E2E_BASE ?? "http://localhost:3000";
const EMAIL = process.env.E2E_EMAIL;
const PASSWORD = process.env.E2E_PASSWORD;
if (!EMAIL || !PASSWORD) throw new Error("E2E_EMAIL und E2E_PASSWORD setzen (Testkonto ohne Produkte)");
const OUT = new URL("../e2e-shots/", import.meta.url).pathname;
await import("node:fs").then((fs) => fs.mkdirSync(OUT, { recursive: true }));
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: "de-CH" });
const page = await ctx.newPage();
const consoleErrors = [];
// caret-color: Playwright blendet den Cursor für Screenshots aus -> künstliche Hydration-Warnung
page.on("console", (m) => m.type() === "error" && !m.text().includes("caret-color") && !m.text().includes("hydrated but some attributes") && consoleErrors.push(m.text()));
page.on("pageerror", (e) => consoleErrors.push(String(e)));

try {
  // 1. Ohne Login -> /login
  await page.goto(BASE + "/produkte/neu");
  check("Ohne Login Umleitung auf /login", page.url().endsWith("/login"), page.url());
  await page.screenshot({ path: OUT + "01-login.png", fullPage: true });

  // falsches Passwort
  await page.fill("#email", EMAIL);
  await page.fill("#password", "falsch");
  await page.click("button[type=submit]");
  await page.getByText("E-Mail oder Passwort stimmt nicht.").waitFor({ timeout: 10000 });
  check("Falsches Passwort zeigt Fehler, E-Mail bleibt", (await page.inputValue("#email")) === EMAIL);

  // 2. Login
  await page.fill("#password", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL(BASE + "/", { timeout: 15000 });
  await page.getByText("Noch keine Produkte").waitFor();
  check("Login + leere Übersicht", true);
  await page.screenshot({ path: OUT + "02-empty.png", fullPage: true });

  // 3. Validierung
  await page.goto(BASE + "/produkte/neu");
  await page.click("button[type=submit]");
  await page.locator("#name-error").waitFor({ timeout: 10000 });
  check("Validierung leeres Formular", await page.locator("#pack_size-error").isVisible());
  await page.fill("#name", "Test behalten");
  await page.click("button[type=submit]");
  await page.locator("#pack_size-error").waitFor();
  await page.waitForTimeout(300);
  check("Eingaben bleiben nach Fehler", (await page.inputValue("#name")) === "Test behalten", await page.inputValue("#name"));

  // 4. Produkt täglich
  await page.fill("#name", "Katheter CH12");
  await page.check("input[name=category][value=catheter]");
  await page.fill("#pack_size", "30");
  await page.fill("#daily_usage", "6");
  await page.fill("#stock", "40");
  check("Details sind zu Beginn zugeklappt", !(await page.isVisible("#shop_url")));
  await page.click("summary");
  await page.fill("#shop_url", "https://example.com/shop");
  await page.screenshot({ path: OUT + "03-form.png", fullPage: true });
  await page.click("button[type=submit]");
  await page.waitForURL(/\/produkte\/[0-9a-f-]{36}$/, { timeout: 15000 });
  const detailUrl = page.url();
  const days1 = await page.locator("main p.num").first().textContent();
  check("Täglich: 40 / 6 = 6 Tage, rot", days1?.includes("6 Tage") && (await page.getByText("Knapp").first().isVisible()), days1);
  check("Titel ohne Produktname", !(await page.title()).includes("Katheter"), await page.title());
  await page.screenshot({ path: OUT + "04-detail-low.png", fullPage: true });

  // 5. Lieferung +1 Packung -> 70 -> 11 Tage gelb
  await page.getByRole("button", { name: "+ 1 Packung erfassen" }).click();
  await page.getByText("Gespeichert.").first().waitFor({ timeout: 10000 });
  await page.waitForFunction(() => document.querySelector("main p.num")?.textContent?.includes("11 Tage"), null, { timeout: 10000 });
  check("Lieferung: 70 Stück -> 11 Tage, gelb", await page.getByText("Bald").first().isVisible());

  // 6. Zählen -> 100 -> 16 Tage grün
  await page.fill("#count-qty", "100");
  await page.getByRole("button", { name: "Bestand speichern" }).click();
  await page.waitForFunction(() => document.querySelector("main p.num")?.textContent?.includes("16 Tage"), null, { timeout: 10000 });
  check("Zählung: 100 -> 16 Tage, grün", await page.getByText("Genug").first().isVisible());
  const historyCount = await page.locator("ol li").count();
  check("Verlauf hat 3 Einträge", historyCount === 3, String(historyCount));

  // 7. Bearbeiten: Verbrauch 10 -> 10 Tage
  await page.click("text=Bearbeiten");
  await page.fill("#daily_usage", "10");
  await page.click("button[type=submit]");
  await page.waitForURL(detailUrl);
  const days2 = await page.locator("main p.num").first().textContent();
  check("Verbrauch geändert -> 9 volle Tage (99.99 / 10)", days2?.includes("9 Tage"), days2);

  // 8. Packungsmodus
  await page.goto(BASE + "/produkte/neu");
  await page.fill("#name", "Wundsalbe");
  await page.check("input[name=category][value=care]");
  await page.check("input[name=tracking_mode][value=packages]");
  await page.fill("#stock", "3"); // nur Pflichtfelder, Details bleiben leer
  await page.click("button[type=submit]");
  await page.waitForURL(/\/produkte\/[0-9a-f-]{36}$/, { timeout: 15000 });
  const salbeUrl = page.url();
  check("Packungsmodus: 3 zu, grün", await page.getByText("Genug").first().isVisible());
  await page.getByRole("button", { name: "Packung geöffnet" }).click();
  await page.waitForFunction(() => document.querySelector("main p.num")?.textContent?.includes("Noch 2 Packungen"), null, { timeout: 10000 });
  await page.getByRole("button", { name: "Packung geöffnet" }).click();
  await page.waitForFunction(() => document.querySelector("main p.num")?.textContent?.includes("Noch 1 Packung"), null, { timeout: 10000 });
  check("Nach 2x geöffnet: 1 Packung, knapp", await page.getByText("Knapp").first().isVisible());
  await page.screenshot({ path: OUT + "05-packages.png", fullPage: true });

  // 9. Übersicht: knapp zuoberst
  await page.goto(BASE + "/");
  const names = await page.locator("main li h3").allTextContents();
  check("Übersicht: knappes zuoberst", names[0] === "Wundsalbe", names.join(", "));
  check("Überschrift knapp", await page.getByText("1 Produkt ist knapp").isVisible());
  await page.screenshot({ path: OUT + "06-overview.png", fullPage: true });

  // 10. Header
  const res = await page.request.get(BASE + "/");
  check("Cache-Control no-store", (res.headers()["cache-control"] || "").includes("no-store"), res.headers()["cache-control"]);
  check("X-Frame-Options DENY", res.headers()["x-frame-options"] === "DENY");

  // 11. Export
  const exp = await page.request.get(BASE + "/api/export");
  const json = await exp.json();
  check("Export JSON", json.products?.length === 2 && json.stock_events?.length >= 6, `${json.products?.length} Produkte, ${json.stock_events?.length} Events`);

  // 12. Einstellungen
  await page.goto(BASE + "/einstellungen");
  await page.fill("#notify_email", "kein-mail");
  check("Einstellungen: ungültige E-Mail abgelehnt", await page.$eval("#notify_email", (el) => !el.checkValidity()));
  await page.fill("#notify_email", EMAIL);
  await page.getByRole("button", { name: "Speichern" }).click();
  await page.getByText("Gespeichert.").waitFor({ timeout: 10000 });
  check("Einstellungen gespeichert", true);
  await page.screenshot({ path: OUT + "07-settings.png", fullPage: true });

  // 13. Löschen
  await page.goto(salbeUrl);
  await page.getByRole("button", { name: "Produkt löschen" }).click();
  await page.getByRole("button", { name: "Ja, löschen" }).click();
  await page.waitForURL(BASE + "/", { timeout: 10000 });
  check("Produkt gelöscht", (await page.locator("main li h3").count()) === 1);

  // 14. Fremde/ungültige ID
  const r404 = await page.goto(BASE + "/produkte/00000000-0000-0000-0000-000000000000");
  check("Fremde ID -> 404", r404?.status() === 404, String(r404?.status()));

  // 15. Dark Mode + Desktop
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(BASE + "/");
  await page.screenshot({ path: OUT + "08-overview-dark.png", fullPage: true });
  await page.goto(detailUrl);
  await page.screenshot({ path: OUT + "09-detail-dark.png", fullPage: true });
  await page.emulateMedia({ colorScheme: "light" });
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const [name, path] of [["10-desktop-overview", "/"], ["11-desktop-detail", detailUrl.replace(BASE, "")], ["12-desktop-new", "/produkte/neu"], ["13-desktop-settings", "/einstellungen"]]) {
    await page.goto(BASE + path);
    await page.screenshot({ path: OUT + name + ".png", fullPage: true });
  }
  const forms = await page.goto(BASE + detailUrl.replace(BASE, "")).then(() => page.locator("#count-qty").count());
  check("Bestandsformular nur einmal im DOM", forms === 1, String(forms));

  // 16. Horizontaler Scroll auf 360px
  await page.setViewportSize({ width: 360, height: 780 });
  for (const path of ["/", detailUrl.replace(BASE, ""), "/produkte/neu", "/einstellungen"]) {
    await page.goto(BASE + path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    check(`Kein horizontaler Scroll 360px ${path.slice(0, 20)}`, !overflow);
  }

  // 17. Manifest + Icons + SW
  const mf = await page.request.get(BASE + "/manifest.webmanifest");
  check("Manifest", mf.ok() && (await mf.json()).name === "RefillRadar");
  for (const s of [96, 180, 192, 512]) {
    const ic = await page.request.get(BASE + "/pwa-icons/" + s);
    check(`Icon ${s}`, ic.ok() && ic.headers()["content-type"] === "image/png");
  }
  const sw = await page.request.get(BASE + "/sw.js");
  check("Service Worker erreichbar", sw.ok());

  // 18. Logout
  await page.goto(BASE + "/einstellungen");
  await page.getByRole("button", { name: "Abmelden" }).click();
  await page.waitForURL(BASE + "/login", { timeout: 10000 });
  await page.goto(BASE + "/");
  check("Nach Logout geschützt", page.url().endsWith("/login"));
} catch (e) {
  check("Ablauf abgebrochen", false, String(e).slice(0, 400));
  await page.screenshot({ path: OUT + "error.png", fullPage: true }).catch(() => {});
} finally {
  check("Keine Konsolenfehler", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | ").slice(0, 400));
  console.log(results.join("\n"));
  await browser.close();
}
