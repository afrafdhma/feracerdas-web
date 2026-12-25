import { charts } from "./analytics.mjs";
import { routeMap } from "./map.mjs";
import { operations } from "./operations.mjs";
import { request } from "./client.mjs";
const pages = {orders:"Pesanan",stock:"Stok",shipments:"Pengiriman",map:"Peta",analytics:"Analitik"};
const $ = id => document.getElementById(id);
export const view = $("view");
export function element(tag,text) {
  const node=document.createElement(tag);
  if(text!==undefined) node.textContent=text;
  return node;
}
let token = sessionStorage.getItem("kc-token");
export const api = (path, options) => request(path, token, options);
async function render() {
  $("login").hidden=Boolean(token);
  $("workspace").hidden=!token;
  $("logout").hidden=!token;
  if(!token) return;
  const page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):"orders";
  const nav=document.querySelector("nav"); nav.replaceChildren();
  for(const [key,label] of Object.entries(pages)){
    const link=element("a",label); link.href="#"+key;
    if(key===page) link.setAttribute("aria-current","page");
    nav.append(link);
  }
  const panel=element("section"); view.replaceChildren(element("h1", pages[page]),panel); if(page==="analytics") await charts(panel,api,element); else if(page==="map") await routeMap(panel,api,element); else await operations(page,panel,api,element);
}
$("credentials").addEventListener("submit",async event=>{
  event.preventDefault();
  const form=event.currentTarget; const button=form.querySelector("button");
  button.disabled=true; $("error").textContent="";
  try {
    const result=await request("/api/login",null,{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(form)))});
    token=result.token; sessionStorage.setItem("kc-token",token);form.reset();render();
  } catch(error) {$("error").textContent=error.message;}
  finally {button.disabled=false;}
});
$("logout").onclick=()=>{token=null;sessionStorage.removeItem("kc-token");render();};
window.addEventListener("hashchange",render);render();



