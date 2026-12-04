import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  name.copy(out, 4);
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([name, data])), 8 + data.length);
  return out;
}

function makePng(pixels, width, height) {
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 4);
    row[0] = 0;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      pixels.copy(row, 1 + x * 4, i, i + 4);
    }
    rows.push(row);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const compressed = zlib.deflateSync(Buffer.concat(rows));
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", compressed),
    chunk("IEND", Buffer.alloc(0))
  ]);
}

function texture(kind) {
  const width = 64, height = 64;
  const pixels = Buffer.alloc(width * height * 4);
  const human = kind === "human";
  const palette = human ? {
    skin:[198,151,111,255], shade:[133,91,65,255], hair:[66,48,36,255],
    cloth:[69,111,61,255], dark:[42,67,43,255], trim:[205,177,105,255],
    pants:[75,79,83,255], boot:[43,42,39,255]
  } : {
    skin:[211,199,211,255], shade:[137,112,145,255], hair:[31,25,39,255],
    cloth:[66,43,91,255], dark:[30,22,45,255], trim:[139,65,100,255],
    pants:[43,34,58,255], boot:[22,19,30,255]
  };
  const set = (x,y,c) => {
    const i=(y*width+x)*4;
    pixels.set(c,i);
  };
  const rect=(x0,y0,x1,y1,c)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)set(x,y,c);};

  // Head UV atlas (0..32 x 0..16): skin, hairline and small facial details.
  rect(0,0,32,16,palette.skin);
  rect(0,0,32,4,palette.hair);
  rect(0,4,32,6,palette.shade);
  for (const x of [9,21]) rect(x,9,x+2,11,palette.hair);
  if (!human) {
    rect(13,12,19,14,[116,38,58,255]);
    rect(8,7,10,9,[160,35,55,255]);
    rect(22,7,24,9,[160,35,55,255]);
  } else {
    rect(13,12,19,13,palette.shade);
  }

  // Torso UV.
  rect(16,16,48,40,palette.cloth);
  rect(16,16,48,19,palette.dark);
  rect(28,16,32,40,palette.trim);
  rect(16,28,48,31,palette.dark);
  if (!human) {
    rect(16,19,21,40,palette.dark);
    rect(43,19,48,40,palette.dark);
    rect(24,20,40,22,palette.trim);
  } else {
    rect(19,21,25,25,palette.trim);
  }

  // Arms and legs UV.
  rect(40,16,56,40,human ? palette.cloth : palette.dark);
  rect(40,19,56,22,palette.trim);
  rect(0,32,16,44,palette.pants);
  rect(0,41,16,44,palette.boot);
  rect(16,44,32,56,palette.boot);
  rect(32,44,48,56,palette.dark);
  rect(48,44,64,56,palette.trim);

  // Pixel shading keeps the texture readable at Minecraft scale.
  for (let y=0;y<64;y++) for (let x=0;x<64;x++) {
    if (((x+y)%11===0) && pixels[(y*width+x)*4+3]!==0) {
      const i=(y*width+x)*4;
      pixels[i]=Math.max(0,pixels[i]-7);
      pixels[i+1]=Math.max(0,pixels[i+1]-7);
      pixels[i+2]=Math.max(0,pixels[i+2]-7);
    }
  }
  return makePng(pixels,width,height);
}

const root = path.resolve("BEDROCK/VN_VampireCraft_RP/textures/entity");
fs.mkdirSync(root,{recursive:true});
for (const faction of ["human","vampire"]) {
  const file=path.join(root, faction === "human" ? "human_guard.png" : "vampire_scout.png");
  fs.writeFileSync(file,texture(faction));
  console.log("Generated "+file);
}

// Reuse the original faction textures in the Java Edition resource namespace.
const javaRoot = path.resolve("JAVA/src/main/resources/assets/vn_vampirecraft/textures/entity");
fs.mkdirSync(javaRoot, { recursive: true });
fs.copyFileSync(path.join(root, "human_guard.png"), path.join(javaRoot, "human.png"));
fs.copyFileSync(path.join(root, "vampire_scout.png"), path.join(javaRoot, "vampire.png"));
console.log("Copied original faction textures into Java resources.");
