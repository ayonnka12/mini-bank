(function(){
const B=typeof require==="function"?require("./logic.js"):Bank;
const tests=[
["Deposit increases balance",()=>new B.Account(100).deposit(50)===150],
["Cannot withdraw more than balance",()=>{try{new B.Account(100).withdraw(101);return false}catch{return true}}],
["Daily limit across accounts",()=>{try{new B.Account(1000).withdraw(201,300);return false}catch{return new B.Account(1000).withdraw(200,300)===800}}],
["Savings withdrawal includes fee",()=>new B.SavingsAccount(100).withdraw(10)===89],
["Savings interest is 5%",()=>new B.SavingsAccount(200).interest()===210]
];
let pass=0;for(const [name,fn] of tests){let ok=false;try{ok=fn()}catch{}if(ok)pass++;const msg=(ok?"PASS":"FAIL")+" — "+name;if(typeof document!=="undefined"){const p=document.createElement("p");p.textContent=msg;document.body.append(p);}else console.log(msg);}
if(typeof document!=="undefined"){const h=document.createElement("h2");h.textContent=pass+"/5 passed";document.body.append(h);}else if(pass!==tests.length)process.exitCode=1;
})();
