export async function compressPhoto(file:File):Promise<Blob>{
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>10*1024*1024)throw new Error("Choose JPG, PNG or WebP up to 10 MB.");
 const bitmap=await createImageBitmap(file);
 try{
 if(bitmap.width*bitmap.height>50000000)throw new Error("Image resolution is too large.");
 const canvas=document.createElement("canvas");const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Image processing unavailable.");
 let scale=Math.min(1,1920/Math.max(bitmap.width,bitmap.height));
 for(let attempt=0;attempt<6;attempt++){
 canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
 for(const quality of [.92,.88,.84,.80]){
 const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",quality));
 if(!blob||blob.type!=="image/webp")throw new Error("WebP encoding unavailable in this browser.");
 if(blob.size<=500*1024)return blob;
 }
 scale*=.8;
 }
 throw new Error("Photo could not be compressed below 500 KB.");
 }finally{bitmap.close();}
}
