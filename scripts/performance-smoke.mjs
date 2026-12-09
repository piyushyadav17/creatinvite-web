// Optional lab measurement against an isolated production build; never field INP.
import {pathToFileURL} from "node:url";
import {writeFile} from "node:fs/promises";
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const {default:lighthouse}=await import(pathToFileURL(process.env.LIGHTHOUSE_MODULE).href);
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH,args:[...JSON.parse(process.env.PLAYWRIGHT_ARGS||"[]"),"--remote-debugging-port=9222"]});
try{
 const result=await lighthouse(process.env.PERFORMANCE_ORIGIN||"http://127.0.0.1:3000/",{port:9222,output:"json",logLevel:"error"},{extends:"lighthouse:default",settings:{onlyCategories:["performance","accessibility","best-practices","seo"]}});
 if(!result?.lhr)throw new Error("No Lighthouse result");
 const {lhr}=result;
 const metrics={fetchTime:lhr.fetchTime,version:lhr.lighthouseVersion,environment:lhr.environment,settings:lhr.configSettings,scores:Object.fromEntries(Object.entries(lhr.categories).map(([key,v])=>[key,v.score])),lcp:lhr.audits["largest-contentful-paint"].numericValue,cls:lhr.audits["cumulative-layout-shift"].numericValue,tbt:lhr.audits["total-blocking-time"].numericValue,failedAudits:Object.values(lhr.audits).filter(a=>a.score!==null&&a.score<1).map(a=>({id:a.id,title:a.title,score:a.score,displayValue:a.displayValue}))};
 console.log(JSON.stringify(metrics,null,2));
 if(process.env.PERFORMANCE_OUTPUT)await writeFile(process.env.PERFORMANCE_OUTPUT,JSON.stringify(metrics,null,2));
}finally{await browser.close();}
