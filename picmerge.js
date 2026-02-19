// picmerge.js — Canvas-based image merger
// Draws imageObj1 as the background layer, then composites imageObj2 on top.
// The final merged result is exported as a PNG data URL and appended to the page.

const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");
const imageObj1 = new Image();
const imageObj2 = new Image();

imageObj1.src = "1.png";
imageObj1.onload = function () {
  ctx.drawImage(imageObj1, 0, 0, 328, 526);
  imageObj2.src = "2.png";
  imageObj2.onload = function () {
    ctx.drawImage(imageObj2, 15, 85, 300, 300);

    const img = canvas.toDataURL("image/png");
    const output = document.createElement("img");
    output.src = img;
    output.width = 328;
    output.height = 526;
    document.body.appendChild(output);

    console.log("Image merge complete.");
  };
};
