import puppeteer from "puppeteer";
import { saveContactsToJSON } from "./helpers.js";

async function asha_scraper(state = "Alaska") {
  const generateURL = (count = 0, state = "Alaska") =>
    encodeURI(
      `https://find.asha.org/pro/#sort=relevancy&numberOfResults=100&first=${count}&f:@state=[${state}]`
    );
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  let totalResults = 0;
  let allNamesURLs = [];

  try {
    await page.goto(generateURL(0, state));
    await page.waitForSelector("span.CoveoQuerySummary");
    totalResults = await page.$eval("span.CoveoQuerySummary", (el) => {
      const regex = /of\s+([\d,]+)/;
      const total = el.textContent.match(regex)[1].replace(/,/g, "");
      return parseInt(total);
    });
    console.log("TOTAL PAGES ==== ", totalResults);
  } catch (e) {
    console.log("MAIN PAGE FAILED DUE TO: ", e.message);
  } finally {
    await browser.close();
  }

  for (let i = 0; i <= totalResults; i += 100) {
    let url = generateURL(i, state);
    let nameURLs = await scrapeSearchPage(url);
    console.log("CURRENT SECTION: ", i);
    allNamesURLs = [...allNamesURLs, ...nameURLs];
  }

  allNamesURLs = Array.from(new Set(allNamesURLs.map(c => c.url)))
  .map(url => allNamesURLs.find(c => c.url === url));
  
  console.log("TOTAL URLS:", allNamesURLs.length);

  let result = [];
  for (let i = 0; i < allNamesURLs.length; i += 5) {
    const batch = allNamesURLs.slice(i, i + 5);
    const batchResults = await Promise.all(
      batch.map((contact) => scrapeLink(contact))
    );
    console.log("====== CURRENT BATCH ====== : ", i);
    result.push(...batchResults);
  }

  console.log(result.length);
  await saveContactsToJSON(result, `${state}.json`);
  return result;
}

async function scrapeSearchPage(url) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto(url);
    await page.setViewport({ width: 1080, height: 1024 });
    await page.waitForSelector(
      "#coveo-result-list1 > div > div:nth-child(1) > div > div > div:nth-child(1) > div > a"
    );
    let contacts = await page.$$eval(
      "#coveo-result-list1 > div > div a",
      (elements) => {
        return elements.map((v) => ({ name: v.textContent, url: v.href }));
      }
    );

    return contacts;
  } catch (e) {
    console.log("LISTINGS PAGE FAILED DUE TO: ", e.message);
  } finally {
    await browser.close();
  }
}

async function scrapeLink(contact) {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto(contact.url);
    await page.setViewport({ width: 1080, height: 1024 });
    await page.waitForSelector("#sectionContactInformation");
    let phone = await page.$eval('span[id*="lblPhone"]', (el) =>
      el.textContent.trim()
    );
    let address = await page.$eval('span[id*="lblAddress"]', (el) =>
      el.textContent.trim()
    );

    contact.phone = phone;
    contact.address = address;
    console.log(JSON.stringify(contact));
    return contact;
  } catch (e) {
    console.log("CONTACT PAGE FAILED DUE TO: ", e.message);
  } finally {
    await browser.close();
  }
}

await asha_scraper();
