const admin = require("firebase-admin");

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://trade-7a17d.firebaseio.com/",
});

const db = admin.database();
const ref = db.ref("/data");
const tableArray = require('./test/crop');

// ref.once("value", function(snapshot) {
//   console.log(snapshot.val());
// });

const tableObj = tableArray[0].TableJson;
const tableKeys = Object.keys(tableArray[0].TableJson);
const newTableArr = [];
for(let i = 1; i< tableKeys.length; i++){
    newTableArr.push({
        'Time': tableObj[i][0],
        'Order ID': tableObj[i][1],
        'Description': tableObj[i][2],
    })
}
console.log(newTableArr)
ref
  .set(newTableArr)
  .then((res) => console.log(res))
  .catch((err) => console.log(err));
