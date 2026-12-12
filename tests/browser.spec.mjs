import { test,expect } from "@playwright/test";
import { STORAGE } from "../lib/state.js";

// All fixtures are isolated from the production routes.
test.beforeEach(async ({page})=>{
  await page.route("**/api/conditions",route=>route.fulfill({json:{
    weather:{code:62,condition:"Light rain",temperature:24,humidity:92,high:26,low:22,forecastDate:"20261213",forecastText:"A few showers.",wet:true,warnings:[],observed:new Date().toISOString()},
    mtr:[],road:[],fetched:Date.now()
  }}));
  await page.route("**/api/news",route=>route.fulfill({json:{
    items:[{title:"Unit test of inflation",source:"BBC News",url:"https://www.bbc.com/news/test",
      syndicated:false,summary:"Test sentence. Another sentence.",date:new Date().toISOString(),tags:["Global","Finance"]}],
    status:[{source:"BBC News",section:"Global",count:1}],fetched:Date.now()
  }}));
});

test("save, reload, structure a note, review, export and restore",async ({page})=>{
  await page.goto("/");
  await expect(page.getByText(/Bring an umbrella/)).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const first=page.getByLabel("Priority 1",{exact:true});
  await first.fill("Plan the day");
  const check=page.getByRole("checkbox",{name:"Complete priority 1"});
  await check.click();
  await page.getByRole("button",{name:"Capture an idea"}).click();
  await page.getByLabel("Capture a thought").fill("Learn a word. Practise it.");
  await page.getByRole("button",{name:"Save idea"}).click();
  await page.getByRole("button",{name:/Instant Structure/}).click();
  await expect(page.getByText("3 actionable next steps")).toBeVisible();
  await page.getByRole("button",{name:/Save Feedback/}).click();
  await page.getByRole("textbox",{name:"Save Feedback"}).fill("Read more.");
  await page.reload();
  await expect(first).toHaveValue("Plan the day");
  await expect(check).toHaveAttribute("aria-checked","true");
  await page.getByRole("navigation").getByText("News",{exact:true}).click();
  await page.getByRole("button",{name:"Read the brief"}).click();
  await page.getByRole("button",{name:"Save Notes"}).click();
  await page.getByPlaceholder("What will you remember from this story?").fill("Remember this");
  await page.getByRole("button",{name:"Learn Concept from Scratch"}).click();
  await expect(page.getByText("Added to Study Deck")).toBeVisible();
  await page.getByRole("button",{name:"Close",exact:true}).click();
  await page.getByRole("navigation").getByText("Study Deck").click();
  await expect(page.getByText("2 cards",{exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Multiple-choice quiz"}).click();
  await page.locator(".question button").first().click();
  await expect(page.locator(".question button.correct")).toHaveCount(1);
  await page.getByRole("button",{name:"Settings and backups"}).click();
  const ready=page.waitForEvent("download");
  await page.getByRole("button",{name:"Export JSON"}).click();
  const saved=await ready;
  page.once("dialog",d=>d.accept());
  await page.locator('input[type="file"]').setInputFiles(await saved.path());
  await expect(first).toHaveValue("Plan the day");
  const data=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),STORAGE);
  expect(data.ideas[0].feedback).toBe("Read more.");
  expect(data.saved[0].notes).toBe("Remember this");
  expect(data.quiz.total).toBe(1);
});

test("offline launch retains personal data and suppresses live claims",async ({ page,context })=>{
  await page.goto("/");
  await page.getByLabel("Priority 1",{exact:true}).fill("Available offline");
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByLabel("Priority 1",{exact:true})).toHaveValue("Available offline");
  await expect(page.getByText("Warnings unavailable")).toBeVisible();
  await context.setOffline(false);
});

test("event replay advances without adding archive items to the personal feed",async({page})=>{
  await page.goto("/");
  await page.getByRole("navigation").getByText("Events",{exact:true}).click();
  const replay=page.locator(".rate-replay");
  await replay.locator("summary").click();
  await expect(replay).toContainText("1 of 3");
  await replay.getByRole("button",{name:"Next report"}).click();
  await expect(replay).toContainText("2 of 3");
  await replay.getByRole("button",{name:"Next report"}).click();
  await expect(replay).toContainText("3 of 3");
  await replay.getByRole("button",{name:"Replay"}).click();
  await expect(replay).toContainText("1 of 3");
  await page.getByRole("navigation").getByText("Today",{exact:true}).click();
  await expect(page.getByRole("button",{name:"Catch me up"})).toHaveCount(0);
});
