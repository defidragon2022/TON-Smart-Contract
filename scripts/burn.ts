
import { toNano, Address } from "@ton/core";
import { NetworkProvider } from "@ton/blueprint";
import { JettonWallet } from "../wrappers/JettonWallet";

// === CONFIGURE THESE ===
const walletAddress = Address.parse("<YOUR_JETTON_WALLET_ADDRESS>"); // Set your JettonWallet address
const burnAmount = toNano("1000"); // Amount to burn (in nano)

export async function run(provider: NetworkProvider) {
    const deployer = provider.sender();
    const myAddress = deployer.address!;
    const myWallet = provider.open(JettonWallet.fromAddress(walletAddress));

    console.log(`Burning ${burnAmount.toString()} tokens from wallet ${walletAddress.toString()}...`);

    await myWallet.send(deployer, { value: toNano("0.05") }, {
        $$type:          "TokenBurn",
        queryId:         4n,
        amount:          burnAmount,
        responseAddress: myAddress
    });

    console.log("✅ Burn transaction sent.");
}