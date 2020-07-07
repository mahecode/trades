const curl = new (require("curl-request"))();

curl
  .setHeaders([
    "Content-Type: multipart/form-data",
    "x-api-key: oORonJOd2F2vFOd8o9YMX2AKZU54zcdH5Jrkx6iP",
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
    console.log(statusCode, body)
    console.log(JSON.stringify(body.Tables[0].TableJson));
    // const extractData = JSON.stringify(body.Tables);
  })
  .catch((e) => {
    console.log(e);
  });
