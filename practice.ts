//Assignment ...
//overdraft
//transfer between banks
//airtime,data,utilities
//unique identity
//interest
//transaction history
//cashback 
//spend and save

interface Transaction {
    type: string
    id: string
    from?: string
    to?: string
    amount: number
    date: Date
}
class Bank{
    private storage: BankAccount [] = []
    private history: Transaction [] = []
    private defaultInterestRate: number = 0.05
    constructor(){
        this.storage = []
        this.history = []
    }
    createAccount(name: string){
        const accountNumber = genAccountNum();
        const newAccount = new BankAccount(accountNumber, name, this.defaultInterestRate)
        this.storage.push(newAccount)
        return{
        success:true,
        message: "Account created successfully",
        data:{
          accountNumber: newAccount.getAccountNumber(),
          name:newAccount.getName(),  
        } 
        };
    }
    findAccount(accountNumber: string): BankAccount | null{
        for(let i = 0;i< this.storage.length;i++){
            if(this.storage[i].getAccountNumber() === accountNumber){
                return this.storage[i]
            }  
        }
        return null; 
    }
    transferMoney(senderAccountNumber:string,recieverAccountNumber:string,amount:number){
        const senderAccount = this.findAccount(senderAccountNumber);
        const receiverAccount = this.findAccount(recieverAccountNumber)
        if(!senderAccount){
            return {
                success : false,
                message: "Sender not found"
            }
        }
         if(!receiverAccount){
             return {
                success : false,
                message: "Receiver not found"
            }
        }
        if(senderAccount.bal < amount){
            return{
                success: false,
                message:"insufficientFunds"
            }
        }

        const result = senderAccount.withdrawal(amount)
        if(!result.success) return result;
        receiverAccount.credit(amount)
        const tx: Transaction = {
            id: genAccountNum() + Date.now(),
            type: "transfer",
            from: senderAccountNumber,
            to: recieverAccountNumber,
            amount: amount,
            date: new Date()
        };
        this.logTransaction(tx)
        return {
            success: true,
            message: "Transfer successful",
            data:{
                senderBalance: senderAccount.bal,
                receiverBalance: receiverAccount.bal
            }    
        }
    }
    //my transaction history method
    logTransaction(tx : Transaction){
        this.history.push(tx)
    }
}
class BankAccount{
    private balance: number = 0;
    private savingsBalance: number = 0;
    private overdraftLimit: number = 1000
    private cashBackRate: number = 0.001;
    private maxSavePercent: number = 30;

    private accountNumber: string
    private name: string
    private interestRate: number = 0.05;
     // private cannot be accessed outside a class
    constructor(accountNumber: string,name: string, interestRate: number){
        this.accountNumber= accountNumber;
        this.name = name;
        this.interestRate = interestRate;
    }
    //getAccount number
     getAccountNumber(): string{
        return this.accountNumber
    }
    // getter for name
     getName(): string{
        return this.name
    }
    //getter
    //what i learnt a getter function has ti return something- functional
    public get bal(): number{
        return this.balance
    }
    //credit - when money enters
    credit(val:number): void{
        this.balance+=val
    }
    // withdrawal limit
    withdrawal(val:number): { success: boolean; message: string }{
        if(this.balance-val < -this.overdraftLimit){
            return{
                success: false,
                message: "Overdraft limit exceeded"
            };
        }
        this.balance -=val
        return {
            success: true,
            message: "Withdrawal successful"
        };
    }
    //apply interest
    applyInterest(): void {
    if (this.balance <= 0) return;
    const interest = this.balance * this.interestRate;
    this.balance += interest;
    }
    //cashback feature
    applyCashback(amount: number): void{
        const cashback = amount * this.cashBackRate;
        this.balance+=cashback;
    }

    spendAndSave(amount: number, savePercent:number): Transaction | void {
        //clamp savePercent to bank limit
        if(savePercent > this.maxSavePercent){
           savePercent = this.maxSavePercent;
        }
        //convert percent to decimal
        const saveAmount = (amount * savePercent) /100
        const spendAmount = amount-saveAmount
    
        // overdraft check
        const result = this.withdrawal(spendAmount);
        if (!result.success) return;
        //update balance
        this.savingsBalance += saveAmount;

        return {
        id: genAccountNum() + Date.now(),
        type: "spend_and_save",
        from: this.accountNumber,
        to: "savings",
        amount: amount,
        date: new Date()
        };
    }
    

    buyService(type: "airtime" | "data" | "utility", amount:number): Transaction | void {
        const result = this.withdrawal(amount);
        if(!result.success){
            return;
        }
        //cashback after spending
        this.applyCashback(amount);
        return {
            id: genAccountNum() + Date.now(),
            type,
            from: this.accountNumber,
            to: "service_provider",
            amount,
            date: new Date()
        };
    } 
}

function genAccountNum(): string {
    return Math.floor(Math.random() * 1_000_000_000).toString();
}
// Minimal Transaction type


const bank = new Bank();

// =======================
// 1. CREATE ACCOUNTS
// =======================
const acc1 = bank.createAccount("Samuel");
const acc2 = bank.createAccount("Ada");

console.log("CREATE ACCOUNT 1:", acc1);
console.log("CREATE ACCOUNT 2:", acc2);

const acc1Number = acc1.data.accountNumber;
const acc2Number = acc2.data.accountNumber;

// =======================
// 2. CREDIT ACCOUNT
// =======================
const a1 = bank.findAccount(acc1Number)!;
a1.credit(1000);

console.log("BAL AFTER CREDIT:", a1.bal);

// =======================
// 3. TRANSFER MONEY
// =======================
const transfer = bank.transferMoney(acc1Number, acc2Number, 200);

console.log("TRANSFER RESULT:", transfer);

// =======================
// 4. WITHDRAWAL TEST
// =======================
const withdraw = a1.withdrawal(100);

console.log("WITHDRAW RESULT:", withdraw);
console.log("BAL AFTER WITHDRAW:", a1.bal);

// =======================
// 5. INTEREST TEST
// =======================
a1.applyInterest();

console.log("BAL AFTER INTEREST:", a1.bal);

// =======================
// 6. CASHBACK TEST (via service)
// =======================
const serviceTx = a1.buyService("airtime", 100);

console.log("SERVICE TX:", serviceTx);
console.log("BAL AFTER CASHBACK:", a1.bal);

// =======================
// 7. SPEND & SAVE TEST
// =======================
const spendTx = a1.spendAndSave(200, 20);

console.log("SPEND & SAVE TX:", spendTx);
console.log("FINAL BAL:", a1.bal);

