
import { toNano, Address, beginCell, Cell, Dictionary } from "@ton/core";
import { sha256_sync }                        from "@ton/crypto";
import { NetworkProvider }                    from "@ton/blueprint";
import { JettonMaster }                     from "../build/JettonMaster/JettonMaster_JettonMaster";
import { JettonWallet }                     from "../build/JettonMaster/JettonMaster_JettonWallet";



const TOKEN_CONFIG = {
    name: "Defi Dragon",
    symbol: "DFD",
    description: "The official token of my awesome project on TON",
    decimals: "9",
    image: "https://i.pinimg.com/474x/3f/36/fc/3f36fcdd50dcbfd4a15080c52743a596.jpg",   // Minimum size: 256x256 px, PNG or JPEG
    totalSupply: toNano("1000000"),   
};


function buildTokenMetadata(config: typeof TOKEN_CONFIG): Cell {

    function makeSnakeCell(str: string): Cell {
        const bytes = Buffer.from(str, "utf-8");
        return beginCell()
            .storeUint(0, 8)  
            .storeBuffer(bytes)
            .endCell();
    }

    function toKey(fieldName: string): bigint {
        return BigInt("0x" + sha256_sync(fieldName).toString("hex"));
    }
    const dict = Dictionary.empty(
        Dictionary.Keys.BigUint(256),
        Dictionary.Values.Cell()
    );

    dict.set(toKey("name"),        makeSnakeCell(config.name));
    dict.set(toKey("symbol"),      makeSnakeCell(config.symbol));
    dict.set(toKey("decimals"),    makeSnakeCell(config.decimals));
    dict.set(toKey("image"),       makeSnakeCell(config.image));
    dict.set(toKey("description"), makeSnakeCell(config.description));

    return beginCell()
        .storeUint(0, 8)  
        .storeDict(dict)
        .endCell();
}

export async function run(provider: NetworkProvider) {
    const deployer        = provider.sender();
    const deployerAddress = deployer.address!;

    console.log("\n🚀 Deploying Jetton to TON...");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("Name:        ", TOKEN_CONFIG.name);
    console.log("Symbol:      ", TOKEN_CONFIG.symbol);
    console.log("Decimals:    ", TOKEN_CONFIG.decimals);
    console.log("Total supply:", TOKEN_CONFIG.totalSupply.toString(), "nano");
    console.log("Image:       ", TOKEN_CONFIG.image);
    console.log("Deployer:    ", deployerAddress.toString());
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    const contentCell = buildTokenMetadata(TOKEN_CONFIG);
    const walletCode = (await JettonWallet.fromInit(
        deployerAddress, deployerAddress, beginCell().endCell()
    )).init!.code;

    
    const jettonMaster = provider.open(
        await JettonMaster.fromInit(
            deployerAddress,   
            contentCell,       
            walletCode         
        )
    );

    console.log("📦 Deploying JettonMaster...");
    await jettonMaster.send(
        deployer,
        { value: toNano("0.05") },  
        { $$type: "Deploy", queryId: 0n }
    );

    await provider.waitForDeploy(jettonMaster.address);

    console.log("✅ JettonMaster deployed!");
    console.log("   Address:", jettonMaster.address.toString());
    // ── Mint initial supply ───────────────────────────────────────
    // value  : total TON attached to the Mint message.
    //          Must cover: master gas (~0.01) + tonAmount forwarded to
    //          the new wallet (~0.05) + action fees (~0.01). Use 0.2 to
    //          be safe; any excess is returned to your wallet as Excesses.
    // tonAmount : TON forwarded from the master to the new JettonWallet.
    //             The wallet needs this to pay for its own deployment and
    //             to keep a minimum storage balance.
    console.log("\n💰 Minting", TOKEN_CONFIG.totalSupply.toString(), "tokens...");

    await jettonMaster.send(
        deployer,
        { value: toNano("0.2") },
        {
            $$type:     "Mint",
            queryId:    1n,
            to:         deployerAddress,
            tonAmount:  toNano("0.05"),   // forwarded to JettonWallet for deployment + storage
            mintAmount: TOKEN_CONFIG.totalSupply
        }
    );

    console.log("⏳ Waiting for mint to settle (≈15 s on testnet)...");
    await new Promise(r => setTimeout(r, 15000));

    const yourWalletAddress = await jettonMaster.getGetWalletAddress(deployerAddress);

    console.log("\n🎉 Done! Your token is live.");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("JettonMaster address :", jettonMaster.address.toString());
    console.log("Your token wallet    :", yourWalletAddress.toString());
    console.log("Explorer (testnet)   :",
        `https://testnet.tonviewer.com/${jettonMaster.address.toString()}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    
}
