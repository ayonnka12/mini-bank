(function(root){
const LIMIT=500, FEE=1, RATE=0.05;
class Account {
  constructor(balance=0){this.balance=balance;}
  deposit(amount){return this.balance+positive(amount);}
  withdraw(amount,used=0){amount=positive(amount);if(used+amount>LIMIT)throw Error('Daily withdrawal limit: 500 Gold');if(amount+this.fee>this.balance)throw Error('Insufficient balance');return this.balance-amount-this.fee;}
  get fee(){return 0;}
}
class SavingsAccount extends Account{
  get fee(){return FEE;}
  interest(){const gain=Math.floor(this.balance*RATE);if(gain<1)throw Error('Balance must be at least 20 Gold');return this.balance+gain;}
}
function positive(n){n=Number(n);if(!Number.isSafeInteger(n)||n<1||n>100000000)throw Error('Enter a positive whole amount');return n;}
const api={Account,SavingsAccount,positive,LIMIT,FEE,RATE};
if(typeof module!=='undefined')module.exports=api;else root.Bank=api;
})(globalThis);
