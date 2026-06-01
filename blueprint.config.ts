import { Config } from "@ton/blueprint";
export const config: Config = {
    network: {
        endpoint: `https://testnet.toncenter.com/api/v2/jsonRPC?api_key=${process.env.TONCENTER_API_KEY ?? ""}`,
        type:     "testnet",
        version:  "v2",
        timeout:  120000,

    },
};
