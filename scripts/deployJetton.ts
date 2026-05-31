import { toNano, Address, beginCell, Cell } from "@ton/core";
import { NetworkProvider }                  from "@ton/blueprint";
import { JettonMaster }                     from "../wrappers/JettonMaster";
import { JettonWallet }                     from "../wrappers/JettonWallet";



const TOKEN_CONFIG = {
    name: "My Awesome Token",
    symbol: "MAT",
    description: "The official token of my awesome project on TON",
    decimals: "9",  
    image: "https://your-project.com/token-logo.png", // Minimum size: 256x256 px, PNG or JPEG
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

    const KEYS = {
        uri:         0x70e5d7b6n,   
        name:        0x82a3537fn,   
        description: 0x597a955bn,  
        image:       0x6105d721n,  
        symbol:      0xb76a7ca5n,   
        decimals:    0xee80fd21n,  
    };

    const metadataCell = beginCell()
        .storeUint(0, 8)                    
        .storeUint(1, 1)                   
        .storeRef(
            beginCell()
                .storeUint(Number(KEYS.name), 32)
                .storeRef(makeSnakeCell(config.name))
            .endCell()
        )
        .storeUint(1, 1)
        .storeRef(
            beginCell()
                .storeUint(Number(KEYS.symbol), 32)
                .storeRef(makeSnakeCell(config.symbol))
            .endCell()
        )
        .storeUint(1, 1)
        .storeRef(
            beginCell()
                .storeUint(Number(KEYS.decimals), 32)
                .storeRef(makeSnakeCell(config.decimals))
            .endCell()
        )
        .storeUint(1, 1)
        .storeRef(
            beginCell()
                .storeUint(Number(KEYS.image), 32)
                .storeRef(makeSnakeCell(config.image))
            .endCell()
        )
        .storeUint(1, 1)
        .storeRef(
            beginCell()
                .storeUint(Number(KEYS.description), 32)
                .storeRef(makeSnakeCell(config.description))
            .endCell()
        )
        .storeUint(0, 1)                    
        .endCell();

    return metadataCell;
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

    // ── Deploy the JettonMaster contract ─────────────────────────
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

    // ── Mint the initial total supply to your wallet ──────────────
    console.log("\n💰 Minting", TOKEN_CONFIG.totalSupply.toString(), "tokens...");

    await jettonMaster.send(
        deployer,
        { value: toNano("0.05") },  
        {
            $$type:     "Mint",
            queryId:    1n,
            to:         deployerAddress,       
            tonAmount:  toNano("0.02"),         
            mintAmount: TOKEN_CONFIG.totalSupply
        }
    );


    const yourWalletAddress = await jettonMaster.getGetWalletAddress(deployerAddress);

    console.log("\n🎉 Done! Your token is live.");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("JettonMaster address :", jettonMaster.address.toString());
    console.log("Your token wallet    :", yourWalletAddress.toString());
    console.log("Explorer (testnet)   :",
        `https://testnet.tonviewer.com/${jettonMaster.address.toString()}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

}
