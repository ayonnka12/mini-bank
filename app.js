"use strict";
const $=id=>document.getElementById(id);
let db,accounts=[],transactions=[],used=0,busy=false,ready=false;
const status=(message,type="")=>{$("status").textContent=message;$("status").className=type;};
const gold=n=>Number(n).toLocaleString("en-US")+" G";
function node(tag,text,cls){const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;}
function day(s){return new Date(s).toISOString().slice(0,10);}
function controls(){document.querySelectorAll("form button,#interest").forEach(b=>b.disabled=busy||!ready);const available=!!$("selected").value;document.querySelectorAll("#operation button,#interest").forEach(b=>b.disabled=busy||!ready||!available);if(available&&accounts.find(a=>a.id===$("selected").value)?.kind!=="savings")$("interest").disabled=true;}
function render(){
 const previous=$("selected").value; $("accounts").replaceChildren();$("selected").replaceChildren();$("history").replaceChildren();
 $("total").textContent=gold(accounts.reduce((s,a)=>s+Number(a.balance),0));$("count").textContent=accounts.length+" accounts";
 if(!accounts.length)$("accounts").append(node("p","No accounts yet. Create your first wallet.","empty"));
 for(const a of accounts){const card=node("div","","account"), info=node("div","");info.append(node("strong",a.name),node("small",a.kind==="savings"?"Savings • 5% interest":"Checking • no fee"));card.append(info,node("b",gold(a.balance)));$("accounts").append(card);const option=node("option",a.name);option.value=a.id;$("selected").append(option);}
 if(accounts.some(a=>a.id===previous))$("selected").value=previous;
 $("limit").textContent=gold(used)+" / 500 G";$("progress").value=used;
 if(!transactions.length)$("history").append(node("p","No transactions yet.","empty"));
 for(const t of transactions){const a=accounts.find(a=>a.id===t.account_id);const row=node("div","","entry"),info=node("div",""),value=node("div","");info.append(node("strong",t.kind+" • "+(a?.name||"Account")),node("small",new Date(t.created_at).toLocaleString()+(t.fee?" • fee "+gold(t.fee):"")));value.append(node("b",(t.kind==="withdraw"?"−":"+")+gold(t.amount)),node("small","After: "+gold(t.balance_after)));row.append(info,value);$("history").append(row);}
 controls();
}
async function refresh(){const [a,t,l]=await Promise.all([db.from("accounts").select("*").order("created_at"),db.from("transactions").select("*").order("created_at",{ascending:false}).limit(50),db.rpc("daily_withdrawn")]);if(a.error||t.error||l.error)throw (a.error||t.error||l.error);accounts=a.data;transactions=t.data;used=Number(l.data);render();}
async function action(fn,msg){if(busy||!ready)return;busy=true;controls();status("Loading…");try{await fn();await refresh();status(msg,"success");}catch(e){status(e.message||"Request failed. Try again.","error");}finally{busy=false;controls();}}
$("create").addEventListener("submit",e=>{e.preventDefault();const name=$("name").value.trim(),kind=$("kind").value;if(!name)return;action(async()=>{const {data:{user}}=await db.auth.getUser();if(!user)throw Error("Session unavailable");const {error}=await db.from("accounts").insert({name,kind,user_id:user.id});if(error)throw error;e.target.reset();},"Account created.");});
async function operate(kind){const a=accounts.find(a=>a.id===$("selected").value);if(!a)return;action(async()=>{const model=a.kind==="savings"?new Bank.SavingsAccount(Number(a.balance)):new Bank.Account(Number(a.balance));const amount=kind==="interest"?0:Bank.positive($("amount").value);if(kind==="deposit")model.deposit(amount);else if(kind==="withdraw")model.withdraw(amount,used);else model.interest();const {error}=await db.rpc("bank_operation",{p_account:a.id,p_kind:kind,p_amount:amount});if(error)throw error;$("amount").value="";},"Transaction saved.");}
$("operation").addEventListener("submit",e=>{e.preventDefault();operate(e.submitter?.value||"deposit");});
$("interest").addEventListener("click",()=>operate("interest"));$("selected").addEventListener("change",controls);
(async()=>{controls();try{const c=window.BANK_CONFIG;if(!c.url.startsWith("https://")||c.key.startsWith("YOUR_"))throw Error("Add your Supabase URL and public key in config.js.");if(!window.supabase)throw Error("Supabase library could not load.");db=window.supabase.createClient(c.url,c.key);const {data,error}=await db.auth.getSession();if(error)throw error;if(!data.session){const login=await db.auth.signInAnonymously();if(login.error)throw login.error;}await refresh();ready=true;status("Connected to Supabase.","success");}catch(e){status(e.message||"Connection failed.","error");}finally{controls();}})();
