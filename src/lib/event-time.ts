// Fixed IST offset for Indian event scheduling; no browser-local timezone parsing.
const OFFSET=330*60000;
export function toIndiaInput(value?:string){if(!value)return "";const t=Date.parse(value);return Number.isFinite(t)?new Date(t+OFFSET).toISOString().slice(0,16):"";}
export function fromIndiaInput(value:string):string|undefined{
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))return;
 const ms=Date.parse(value+":00+05:30");if(!Number.isFinite(ms)||ms<Date.UTC(1900,0,1)||ms>=Date.UTC(2200,0,1))return;
 const iso=new Date(ms).toISOString();return toIndiaInput(iso)===value?iso:undefined;
}
export function formatEvent(value:string){return new Intl.DateTimeFormat("en-IN",{dateStyle:"long",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(new Date(value))+" IST";}
export function calendarStamp(value:string){return new Date(value).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");}
export function escapeCalendar(value:string){return value.replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");}
export function foldCalendar(line:string){const result:string[]=[];let current="";let bytes=0;for(const c of line){const n=new TextEncoder().encode(c).length;if(bytes+n>75){result.push(current);current=" ";bytes=1;}current+=c;bytes+=n;}result.push(current);return result.join("\r\n");}
