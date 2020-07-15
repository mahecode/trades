const puppeteer = require("puppeteer-core");
const config = require("./config");
const curl = new (require("curl-request"))();
const express = require('express');
const tableCrop = require("./crop");

const app = express();

//PORT
const port = process.env.PORT || 3000;

//FIREBASE CONFIGURATION
const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");
const { response } = require("express");
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://trade-7a17d.firebaseio.com/",
});

//CONSTANT FIELD
const USERNAME_FIELD = "#email";
const PASSWORD_FIELD = "#password";
const BUTTON_SELECTOR =
  "#form-login > div.row > div.col-sm-4.text-right > button.btn.btn-primary.hidden-xs";
const PRODUCTION_KEY = "oORonJOd2F2vFOd8o9YMX2AKZU54zcdH5Jrkx6iP";
// const TEST_API = "ISaRBirdjm5an2y1ujt4y70by8sehdq2TmgeQqTi";

const reloadPage = async (page) => {
  try {
    await page.reload(); 
    setTimeout(() => {
      reloadPage(page);
    }, 600000);
  } catch (error) {
    console.log(error);
  }
}


const recall = async (page, globalReq) => {
  console.log("inside recall");
  await page.screenshot({
    fullPage: true,
    path: `screenshot.jpg`,
  });
  console.log('crop');
  setTimeout(async() => {
    await page.reload
  })
  setTimeout(() => tableCrop(), 1000)
  setTimeout(() => {
    curl
      .setHeaders([
        "Content-Type: multipart/form-data",
        `x-api-key: ${PRODUCTION_KEY}`,
      ])
      .setMultipartBody([
        {
          name: "input",
          contents: "crop.jpeg",
        },
        {
          name: "input",
          file: "./crop.jpeg",
          type: "image/png",
        },
      ])
      .post("https://trigger.extracttable.com/")
      .then(async({ statusCode, body, headers }) => {
        if(statusCode === 403){
          // res.json({msg: 'Bull scraping Bot has been stopped'});
          console.log('Bot has been stopped')
          const browser = browserArr[globalReq.ip];
          await browser.close();
          await delete browserArr[globalReq.ip];
          return;
        }
        console.log(statusCode);
        const extractData = body.Tables[0].TableJson;
        const tableKeys = Object.keys(extractData);
        if(extractData[0]['0'] !== 'Time'){
          if(extractData[1]['0'] === 'Time'){
            console.log('inside hahahaha')
            const newTableArr = [];
          for (let i = 2; i < tableKeys.length; i++) {
            newTableArr.push({
              Time: extractData[i][0],
              "Order ID": extractData[i][1],
              Description: extractData[i][2],
            });
          }
          console.log(newTableArr);
          curl
            .get("https://trade-7a17d.firebaseio.com/data.json")
            .then((response) => {
              const fetchedData = JSON.parse(response.body);
              const newFilteredArr = [];
              for (let i = 0; i < newTableArr.length; i++) {
                let isExist = false;
                for (let j = 0; j < fetchedData.length; j++) {
                  if (
                    newTableArr[i]["Order ID"] === fetchedData[j]["Order ID"]
                  ) {
                    isExist = true;
                    break;
                  }
                }
                if (!isExist) {
                  newFilteredArr.push(newTableArr[i]);
                }
              }
              const newUpdatedArr = [...newFilteredArr, ...fetchedData];
              // console.log(aaaa);
              const db = admin.database();
              const ref = db.ref("/data");
              ref
                .set(newUpdatedArr)
                .then(() => console.log("Added successfully to firebase"))
                .catch((err) => console.log(err));
            })
            .catch(err => console.log(err));
          }
        }
        if (
          extractData[0]["1"] === "Order ID" &&
          extractData[0]["2"] === "Description"
        ) {
          const newTableArr = [];
          for (let i = 1; i < tableKeys.length; i++) {
            newTableArr.push({
              Time: extractData[i][0],
              "Order ID": extractData[i][1],
              Description: extractData[i][2],
            });
          }
          console.log(newTableArr);
          curl
            .get("https://trade-7a17d.firebaseio.com/data.json")
            .then((response) => {
              const fetchedData = JSON.parse(response.body);
              const newFilteredArr = [];
              for (let i = 0; i < newTableArr.length; i++) {
                let isExist = false;
                for (let j = 0; j < fetchedData.length; j++) {
                  if (
                    newTableArr[i]["Order ID"] === fetchedData[j]["Order ID"]
                  ) {
                    isExist = true;
                    break;
                  }
                }
                if (!isExist) {
                  newFilteredArr.push(newTableArr[i]);
                }
              }
              const newUpdatedArr = [...newFilteredArr, ...fetchedData];
              // console.log(aaaa);
              const db = admin.database();
              const ref = db.ref("/data");
              ref
                .set(newUpdatedArr)
                .then(() => console.log("Added successfully to firebase"))
                .catch((err) => console.log(err));
            })
            .catch(err => console.log(err));
        } else {
          console.log("Bad format");
        }
      })
      .catch((e) => {
        console.log(e);
      });
  }, 3000);
  setTimeout(() => {
    recall(page);
  }, 60000);
};

// async function doScreenCapture(url) {
//   try {
//     const browser = await puppeteer.launch({
//       executablePath: "/usr/bin/google-chrome-stable",
//       headless: true,
//       args: ["--start-maximized"],
//     });
//     const page = await browser.newPage();
//     await page.setViewport({ width: 1920, height: 1080 });
//     // await page.setDefaultNavigationTimeout(50000);
//     await page.goto(url, { waitUntil: "domcontentloaded" });
//     await page.click(USERNAME_FIELD);
//     await page.keyboard.type(config.username);
//     await page.click(PASSWORD_FIELD);
//     await page.keyboard.type(config.password);
//     await page.click(BUTTON_SELECTOR);
//     // await page.waitForNavigation();
//     console.log("above recall");
//     setTimeout(() => recall(page), 4000);
//     console.log("below recom");
//   } catch (error) {
//     console.log(error);
//   }
// }

// app.get('/start', (req, res) => {
//   res.json({msg: 'Bull scraping bot has been started and its running with full power'});
//   doScreenCapture('https://app.ragingbull.com/rooms/rb-lottox');
// })

const browserArr = {};

app.get('/start', async(req, res) => {
  console.log(req.ip);
  res.json({msg: 'Bull scraping Bot has been started and its running with full power'});
  try {
    const browser = await puppeteer.launch({
      executablePath: "/usr/bin/google-chrome-stable",
      headless: true,
      args: ["--start-maximized"],
    });
    browserArr[req.ip] = browser;
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    // await page.setDefaultNavigationTimeout(50000);
    await page.goto(config.url, { waitUntil: "domcontentloaded" });
    await page.click(USERNAME_FIELD);
    await page.keyboard.type(config.username);
    await page.click(PASSWORD_FIELD);
    await page.keyboard.type(config.password);
    await page.click(BUTTON_SELECTOR);
    // await page.waitForNavigation();
    console.log("above recall");
    setTimeout(() => {
      console.log('inside reload ahah')
      reloadPage(page);
    }, 600000);
    setTimeout(() => recall(page, req), 7000);
    console.log("below recom");
  } catch (error) {
    console.log(error);
  }
});

app.get('/stop', async(req, res) => {
  try {
    console.log(req.ip);
    res.json({msg: 'Bull scraping Bot has been stopped'});
    const browser = browserArr[req.ip];
    await browser.close();
    await delete browserArr[req.ip];
  } catch (error) {
    console.log(error);
  }
})

app.listen(port, () => console.log(`Server has been started at ${port}`));