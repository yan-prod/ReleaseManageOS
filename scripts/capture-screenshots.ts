import { chromium } from "playwright"

const BASE = process.env.BASE_URL || "http://localhost:3000"

const pages = [
  { name: "dashboard", path: "/dashboard" },
  { name: "releases", path: "/releases" },
  { name: "release-detail", path: "/releases/rel-1" },
  { name: "create-release", path: "/releases/new" },
  { name: "teams", path: "/teams" },
  { name: "services", path: "/services" },
  { name: "login", path: "/login" },
]

async function main() {
  const browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })

  for (const pg of pages) {
    const page = await context.newPage()
    await page.goto(`${BASE}${pg.path}`, { waitUntil: "networkidle" })
    await page.screenshot({ path: `screenshots/${pg.name}.png`, fullPage: true })
    console.log(`Captured: ${pg.name}`)
    await page.close()
  }

  await browser.close()
}

main().catch(console.error)
