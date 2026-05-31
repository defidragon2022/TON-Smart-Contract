
import { toNano, Address, emptySlice } from "@ton/core";
import { NetworkProvider } from "@ton/blueprint";
import { JettonMaster } from "../wrappers/JettonMaster";
import { JettonWallet } from "../wrappers/JettonWallet";

// === CONFIGURE THESE ===
const recipientAddress = Address.parse("<RECIPIENT_WALLET_ADDRESS>"); // Set recipient
const transferAmount = toNano("1000"); // Amount to transfer (in nano)
const jettonMasterAddress = Address.parse("<JETTON_MASTER_ADDRESS>"); // Set JettonMaster address

export async function run(provider: NetworkProvider) {
    const deployer = provider.sender();
    const myAddress = deployer.address!;
    const jettonMaster = provider.open(JettonMaster.fromAddress(jettonMasterAddress));
    const walletAddr = await jettonMaster.getGetWalletAddress(myAddress);
    const myWallet = provider.open(JettonWallet.fromAddress(walletAddr));

    console.log(`Transferring ${transferAmount.toString()} tokens to ${recipientAddress.toString()}...`);

    await myWallet.send(deployer, { value: toNano("0.05") }, {
        $$type:              "TokenTransfer",
        queryId:             3n,
        amount:              transferAmount,
        destination:         recipientAddress,
        responseDestination: myAddress,
        customPayload:       null,
        forwardTonAmount:    0n,
        forwardPayload:      emptySlice()
    });

    console.log("✅ Transfer transaction sent.");
}