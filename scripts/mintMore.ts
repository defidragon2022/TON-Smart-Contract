
import { toNano, Address } from "@ton/core";
import { NetworkProvider } from "@ton/blueprint";
import { JettonMaster } from "../wrappers/JettonMaster";

// === CONFIGURE THESE ===
const recipientAddress = Address.parse("<RECIPIENT_WALLET_ADDRESS>"); // Set recipient
const mintAmount = toNano("500000"); // Amount to mint (in nano)

export async function run(provider: NetworkProvider) {
    const deployer = provider.sender();
    const jettonMaster = provider.open(JettonMaster.fromAddress(
        Address.parse("<JETTON_MASTER_ADDRESS>") // Set JettonMaster address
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