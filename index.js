// snapshot.js
const puppeteer = require("puppeteer-core");
const config = require("./config");
const curl = new (require("curl-request"))();

const tableCrop = require("./crop");

//FIREBASE CONFIGURATION
const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");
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

const recall = async (page) => {
  console.log("inside recall");
  await page.screenshot({
    fullPage: true,
    path: `screenshot.jpg`,
  });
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
      .then(({ statusCode, body, headers }) => {
        console.log(statusCode);
        const extractData = body.Tables[0].TableJson;
        const tableKeys = Object.keys(extractData);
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

async function doScreenCapture(url) {
  try {
    const browser = await puppeteer.launch({
      executablePath: "/usr/bin/google-chrome-stable",
      headless: false,
      args: ["--start-maximized"],
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    // await page.setDefaultNavigationTimeout(50000);
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.click(USERNAME_FIELD);
    await page.keyboard.type(config.username);
    await page.click(PASSWORD_FIELD);
    await page.keyboard.type(config.password);
    await page.click(BUTTON_SELECTOR);
    // await page.waitForNavigation();
    console.log("above recall");
    setTimeout(() => recall(page), 4000);
    console.log("below recom");
  } catch (error) {
    console.log(error);
  }
}

doScreenCapture("https://app.ragingbull.com/rooms/rb-lottox");

// const db = admin.database();
// const ref = db.ref("/data");

// ref.push([
//   {
//     "Time": "6/29/20 07:53:02",
//     "Order ID": "2998127085",
//     "Description": "BOT + +1 IRTYU20 @ 1395.80",
//   },
// ]);
// for(let i = 22; i <= 129; i++){
//   curl.delete(`https://trade-7a17d.firebaseio.com/data/${i}.json`).then((res) => {
//   const hello = res.body;
//   console.log(hello);
// });
// }

// const newTableArr = [ { Time: '7/1/20 14:02:15',
// 'Order ID': '3013614829',
// Description: 'SOLD -20 VERTICAL NKLA 100 (Weeklys) 10 JUL 20 68/66 PUT' },
// { Time: '7/1/20 13:59:37',
// 'Order ID': '3013591560',
// Description: 'SOLD 10 VERTICAL NKLA 100 (Weeklys) 10 JUL 20 68/66 PUT' },
// { Time: '7/1/20 13:44:16',
// 'Order ID': '3013478406',
// Description: 'SOLD -1 NKLA 100 (Weeklys) 2 JUL 20 75 CALL @.25 NASDAQ' },
// { Time: '7/1/20 13:44:16',
// 'Order ID': '3013478406',
// Description: 'SOLD -29 NKLA 100 (Weeklys) 2 JUL 20 75 CALL @.25 NASDAQ' },
// { Time: '7/1/20 13:41:18',
// 'Order ID': '3013454347',
// Description: 'SOLD 5 LULU 100 (Weeklys) 10 JUL 20 320 CALL @3.13 PHLX' },
// { Time: '7/1/20 13:41:13',
// 'Order ID': '3013454309',
// Description: 'SOLD -6 LULU 100 (Weeklys) 2 JUL 20 315 CALL @.95 PHLX' },
// { Time: '7/1/20 13:41:12',
// 'Order ID': '3013454309',
// Description: 'SOLD -1 LULU 100 (Weeklys) 2 JUL 20 315 CALL @.95 BATS' },
// { Time: '7/1/20 13:4112',
// 'Order ID': '3013454309',
// Description: 'SOLD LULU 100 (Weeklys 2 JUL 20 315 CALL @.95 NASDAQ' },
// { Time: '7/1/20 13:41:12',
// 'Order ID': '3013454309',
// Description: 'SOLD -2 LULU 100 (Weeklys) 2 JUL 20 315 CALL @.95' },
// { Time: '7/1/20 13:40:56',
// 'Order ID': '3013449388',
// Description: 'SOLD 150 TTD @427.23013' },
// { Time: '7/1/20 13:33:29',
// 'Order ID': '3013389111',
// Description: 'SOLD -1 BUTTERFLY CMG 100 17 JUL 20 1150/1200/1250 CALL' },
// { Time: '7/1/20 13:22:37',
// 'Order ID': '3013303067',
// Description: 'BOT +10 TTD 100 (Weeklys) 2JUL 20 435 CALL @1.75 NYSE' },
// { Time: '7/1/20 13:21:56',
// 'Order ID': '3013298830',
// Description: 'BOT +50 TTD @423.635' },
// { Time: '7/1/20 13:18:51',
// 'Order ID': '3013273127',
// Description: 'BOT +50 TTD @425.37' },
// { Time: '7/1/20 13:11:26',
// 'Order ID': '3013207743',
// Description: 'BOT +50 TTD @425.7636' },
// { Time: '7/1/20 13:03:28',
// 'Order ID': '3013131500',
// Description: 'BOT +10 IWM 100 17 JUL 20 145 PUT @5.60 PHLX' },
// { Time: '7/1/20 12:53:39',
// 'Order ID': '3012904992',
// Description: 'BOT +20 BUTTERFLY RH 100 17 JUL 20 280/300/320 CALL @1.65' },
// { Time: '7/1/20 12:44:23',
// 'Order ID': '3012967782',
// Description: 'SOLD -10 GRUB 100 17 JUL 20 70 CALL @2.50 NYSE' },
// { Time: '7/1/20 12:43:58',
// 'Order ID': '3012963500',
// Description: 'BOT +10 GRUB 100 17 JUL 20 70 CALL @2.35 PHLX' },
// { Time: '7/1/20 12:43:39',
// 'Order ID': '3012963425',
// Description: 'BOT +10 GRUB 100 17 JUL 20 70 CALL @2.45 NYSE' } ]



// curl
// .get("https://trade-7a17d.firebaseio.com/data.json")
// .then((response) => {
//   const fetchedData = JSON.parse(response.body);
//   const newFilteredArr = [];
//   // console.log(fetchedData);
//   for (let i = 0; i < newTableArr.length; i++) {
//     let isExist = false;
//     for (let j = 0; j < fetchedData.length; j++) {
//       if (
//         newTableArr[i]["Order ID"] === fetchedData[j]["Order ID"]
//       ) {
//         isExist = true;
//         break;
//       }
//     }
//     // console.log(i);
//     if (!isExist) {
//       newFilteredArr.push(newTableArr[i]);
//     }
//   }
//   const aaaa = [...newFilteredArr, ...fetchedData];
//   console.log(aaaa);
//   // const db = admin.database();
//   // const ref = db.ref("/data");
//   // ref
//   //   .push(newFilteredArr)
//   //   .then(() => console.log("Added successfully to firebase"))
//   //   .catch((err) => console.log(err));
// })
// .catch(err => console.log(err));