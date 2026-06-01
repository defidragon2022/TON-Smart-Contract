
import { toNano, Address } from "@ton/core";
import { NetworkProvider } from "@ton/blueprint";
import { JettonMaster } from "../build/JettonMaster/JettonMaster_JettonMaster";

// === CONFIGURE THESE ===
const recipientAddress = Address.parse("0QBT4gjDrfRvZmrqOeciT5JicXq8K-NfwTuj-15yrmrGOSWV"); 
const mintAmount = toNano("500000"); 

export async function run(provider: NetworkProvider) {
    const deployer = provider.sender();
    const jettonMaster = provider.open(JettonMaster.fromAddress(
        Address.parse("EQAMI3lhEkt9BzZgg49xZIgrA8gzsRJvFv8tXIhi8n5hun3m") // Set JettonMaster address
    ));

    console.log(`Minting ${mintAmount.toString()} tokens to ${recipientAddress.toString()}...`);

    await jettonMaster.send(deployer, { value: toNano("0.05") }, {
        $$type:     "Mint",
        queryId:    2n,
        to:         recipientAddress,
        tonAmount:  toNano("0.02"),
        mintAmount: mintAmount
    });

    console.log("✅ Mint transaction sent.");
}