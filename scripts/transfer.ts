
import { toNano, Address, beginCell } from "@ton/core";
import { NetworkProvider } from "@ton/blueprint";
import { JettonMaster } from "../build/JettonMaster/JettonMaster_JettonMaster";
import { JettonWallet } from "../build/JettonMaster/JettonMaster_JettonWallet";


const JETTON_MASTER_ADDRESS = "EQAMI3lhEkt9BzZgg49xZIgrA8gzsRJvFv8tXIhi8n5hun3m"; 
const RECIPIENT_ADDRESS     = "0QAkDd4sxjyPRSkkPGEIgTFlavmsT7kvmT21M8EyEhKRTe9h"; 
const transferAmount        = toNano("1000");

export async function run(provider: NetworkProvider) {
    const deployer  = provider.sender();
    const myAddress = deployer.address!;

 
    const jettonMaster = provider.open(
        JettonMaster.fromAddress(Address.parse(JETTON_MASTER_ADDRESS))
    );
    const walletAddress = await jettonMaster.getGetWalletAddress(myAddress);
    const myWallet      = provider.open(JettonWallet.fromAddress(walletAddress));

    const recipient = Address.parse(RECIPIENT_ADDRESS);

    console.log(`💸 Transferring ${transferAmount.toString()} nano-tokens`);
    console.log(`   From : ${walletAddress.toString()}`);
    console.log(`   To   : ${recipient.toString()}`);

  
    await myWallet.send(deployer, { value: toNano("0.1") }, {
        $$type:              "TokenTransfer",
        queryId:             3n,
        amount:              transferAmount,
        destination:         recipient,        
        responseDestination: myAddress,      
        customPayload:       null,
        forwardTonAmount:    toNano("0.01"),  
        forwardPayload:      beginCell().endCell().beginParse()
    });

    console.log("✅ Transfer transaction sent.");
    console.log("   Check:", `https://testnet.tonviewer.com/${walletAddress.toString()}`);
}