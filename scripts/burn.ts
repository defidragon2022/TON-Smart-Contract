
import { toNano, Address } from "@ton/core";
import { NetworkProvider } from "@ton/blueprint";
import { JettonMaster } from "../build/JettonMaster/JettonMaster_JettonMaster";
import { JettonWallet } from "../build/JettonMaster/JettonMaster_JettonWallet";


const JETTON_MASTER_ADDRESS = "EQAMI3lhEkt9BzZgg49xZIgrA8gzsRJvFv8tXIhi8n5hun3m"; 
const burnAmount = toNano("1000"); 

export async function run(provider: NetworkProvider) {
    const deployer  = provider.sender();
    const myAddress = deployer.address!;

   
    const jettonMaster = provider.open(
        JettonMaster.fromAddress(Address.parse(JETTON_MASTER_ADDRESS))
    );
    const walletAddress = await jettonMaster.getGetWalletAddress(myAddress);
    const myWallet      = provider.open(JettonWallet.fromAddress(walletAddress));

    console.log(`🔥 Burning ${burnAmount.toString()} nano-tokens`);
    console.log(`   From wallet : ${walletAddress.toString()}`);

    // value must cover: wallet gas (~0.01) + master BurnNotification gas (~0.01)
    await myWallet.send(deployer, { value: toNano("0.05") }, {
        $$type:          "TokenBurn",
        queryId:         4n,
        amount:          burnAmount,
        responseAddress: myAddress  
    });

    console.log("✅ Burn transaction sent.");
    console.log("   Check:", `https://testnet.tonviewer.com/${walletAddress.toString()}`);
}