// npm install --save jimp 
// import jimp library to the environment 
var Jimp = require('jimp'); 
  
// User-Defined Function to read the images 
async function tableCrop() { 
  const image = await Jimp.read('./screenshot.jpg'); 
// crop function having crop co-ordinates 
// along with height and width 
  image.crop(320, 630, 800, 420)  
  .write('crop.jpeg'); 
} 

// tableCrop()
module.exports = tableCrop;

// main(); 
//   console.log("Image Processing Completed"); 
