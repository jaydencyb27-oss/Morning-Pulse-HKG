import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir:"./tests",
  testMatch:"**/*.spec.mjs",
  use:{ baseURL:"http://127.0.0.1:3000", trace:"retain-on-failure" },
  projects:[
    {name:"desktop", use:{ ...devices["Desktop Chrome"], viewport:{width:1440,height:960} }},
    {name:"iphone", use:{ ...devices["iPhone 13"] }}
  ],
  webServer:{ command:"npm run start -- --hostname 127.0.0.1", url:"http://127.0.0.1:3000", reuseExistingServer:false }
});
