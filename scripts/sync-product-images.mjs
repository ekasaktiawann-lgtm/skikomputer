import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import vm from "node:vm";

const indexPath="index.html";
const pricePath="pricelist.html";
const html=await fs.readFile(indexPath,"utf8");
const price=await fs.readFile(pricePath,"utf8");
const rowsMatch=price.match(/const products=(\[[\s\S]*?\]);/);
const imagesMatch=html.match(/const images=(\{[\s\S]*?\n \});/);
const imageForMatch=html.match(/const imageFor=name=>\{[\s\S]*?\n \};/);
if(!rowsMatch||!imagesMatch||!imageForMatch)throw new Error("Tidak dapat membaca daftar produk atau pemetaan gambar.");
const products=JSON.parse(rowsMatch[1]);
const {imageFor}=vm.runInNewContext(imagesMatch[0]+"\n"+imageForMatch[0]+"\n({imageFor})",{});
const dir="images/products";
await fs.mkdir(dir,{recursive:true});
const results=[];
const downloaded=new Map();
const imageExt=buffer=>{
  if(buffer.length>3&&buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff)return "jpg";
  if(buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return "png";
  if(buffer.toString("ascii",0,4)==="RIFF"&&buffer.toString("ascii",8,12)==="WEBP")return "webp";
  if(buffer.toString("ascii",0,6)==="GIF87a"||buffer.toString("ascii",0,6)==="GIF89a")return "gif";
  return null;
};
for(const [name] of products){
  let source="";
  try{source=imageFor(name)||"";}catch{}
  if(!/^https?:\/\//i.test(source)){
    results.push({product:name,status:source?"already-local":"no-matching-image",file:source||null});
    continue;
  }
  if(downloaded.has(source)){
    results.push({product:name,status:"shared-image",file:downloaded.get(source)});
    continue;
  }
  let response,buffer,ext;
  for(let attempt=0;attempt<2;attempt++){
    try{
      response=await fetch(source,{headers:{"User-Agent":"SKI-Komputer-Product-Image-Sync/1.0","Accept":"image/avif,image/webp,image/png,image/jpeg,*/*"},signal:AbortSignal.timeout(25000)});
      if(!response.ok)throw new Error("HTTP "+response.status);
      buffer=Buffer.from(await response.arrayBuffer());
      if(buffer.length<1000||buffer.length>8*1024*1024)throw new Error("Ukuran gambar tidak wajar");
      ext=imageExt(buffer);
      if(!ext)throw new Error("Format bukan JPEG/PNG/WebP/GIF");
      break;
    }catch(error){if(attempt===1){response=null;buffer=null;results.push({product:name,status:"download-failed",error:String(error.message)});}}
  }
  if(!buffer)continue;
  const filename=crypto.createHash("sha256").update(source).digest("hex").slice(0,20)+"."+ext;
  const relative=path.posix.join(dir,filename);
  await fs.writeFile(relative,buffer);
  downloaded.set(source,relative);
  results.push({product:name,status:"downloaded",file:relative,bytes:buffer.length});
  html=html.replaceAll(source,relative);
}
await fs.writeFile(indexPath,html);
await fs.writeFile(path.join(dir,"manifest.json"),JSON.stringify({
  generatedAt:new Date().toISOString(),
  totalProducts:products.length,
  downloadedUniqueImages:downloaded.size,
  products:results
},null,2)+"\n");
const ok=results.filter(x=>x.status==="downloaded").length;
const shared=results.filter(x=>x.status==="shared-image").length;
const missing=results.filter(x=>x.status==="no-matching-image"||x.status==="download-failed").length;
console.log(JSON.stringify({totalProducts:products.length,downloadedUniqueImages:ok,sharedProducts:shared,withoutLocalImage:missing},null,2));
