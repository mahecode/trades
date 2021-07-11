const puppeteer = require("puppeteer-core");

const url =
  "https://www1.nseindia.com/products/content/equities/equities/eq_security.htm";

const symbol = "#symbol";
const NSELIST = require("./NSELIST");

// const nsebot = async () => {
//   const browser = await puppeteer.launch({
//     executablePath: "/usr/bin/google-chrome-stable",
//     headless: false,
//     args: ["--start-maximized"],
//   });
//   const page = await browser.newPage();
//   await page.setViewport({ width: 1200, height: 1080 });
//   await page.goto(url, { waitUntil: "domcontentloaded" });
//   const potentialPump = [];
//   const nseLength = NSELIST.length;
//   let iterateCount = 0;
//   const repeatBot = async (nseTicker) => {
//     console.log(nseTicker);
//     // await page.click(symbol);
//     // await page.keyboard.down('Control');
//     // await page.keyboard.press('A');
//     // await page.keyboard.up('Control');
//     // await page.keyboard.press('Backspace');
//     // await page.keyboard.type(nseTicker);
//     // await page.select('#series', 'EQ')

//     // await page.click('#get').then(() => console.log('clicked'))
//     await page.evaluate(() => {
//       document.querySelector("input.reporttitle1").value = nseTicker;

//       document.querySelector("img.getdata-button").click();
//     });
//     console.log("submit");
//     await page.waitForSelector(
//       "#historicalData > table > tbody > tr:nth-child(2) > td:nth-child(15)"
//     );
//     const result = await page.evaluate(() => {
//       const tds = Array.from(document.querySelectorAll("table tr td"));
//       return tds.map((td) => td.innerText);
//     });
//     let deliveryTrade = result.pop();
//     potentialPump.push({
//       symbol: result[0],
//       deliveryTrade: deliveryTrade,
//     });
//     iterateCount = iterateCount + 1;
//     console.log(potentialPump);
//     if (iterateCount < nseLength) {
//       console.log(iterateCount);
//       setTimeout(() => {
//         repeatBot(NSELIST[iterateCount].Symbol);
//       }, 3000);
//     }
//   };
//   repeatBot(NSELIST[iterateCount].Symbol);
// };

// nsebot();

let nseArr = ["HDFC", "RELAXO", "UNIONBANK", "RELIANCE", "ITC"];

let iteratorCount = 0;

let potentialPump = [];

let nsebot = (nseArr) => {
  try {
    $("#symbol")[0].value = nseArr[iteratorCount].Symbol;
    $("#get").click();
    let deliveryTrade = "";
    setTimeout(() => {
      deliveryTrade = $(
        "#historicalData > table > tbody > tr:nth-child(2) > td:nth-child(15)"
      )[0]
        ? $(
            "#historicalData > table > tbody > tr:nth-child(2) > td:nth-child(15)"
          )[0].innerText
        : "0";
      potentialPump.push({
        symbol: nseArr[iteratorCount].Symbol,
        deliveryTrade,
      });
      console.log(potentialPump);
      iteratorCount = iteratorCount + 1;
      if (iteratorCount < nseArr.length) {
        setTimeout(() => {
          nsebot(nseArr);
        }, 2000);
      }
    }, 2000);
  } catch (error) {
    console.log(error);
  }
};



