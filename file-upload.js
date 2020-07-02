const curl = new (require("curl-request"))();

curl
  .setHeaders([
    "Content-Type: multipart/form-data",
    "x-api-key: ISaRBirdjm5an2y1ujt4y70by8sehdq2TmgeQqTi",
  ])
  .setMultipartBody([
    {
      name: "input",
      contents: "test.jpeg",
    },
    {
      name: "input",
      file: "./test.jpeg",
      type: "image/png",
    },
  ])
  .post("https://trigger.extracttable.com/")
  .then(({ statusCode, body, headers }) => {
    console.log(statusCode, body)
    console.log(JSON.stringify(body.Tables[0].TableJson));
    // const extractData = JSON.stringify(body.Tables);
  })
  .catch((e) => {
    console.log(e);
  });
