import { Blockchain, SandboxContract, TreasuryContract } from '@ton/sandbox';
import { toNano, beginCell, Dictionary } from '@ton/core';
import { sha256_sync } from '@ton/crypto';
import { JettonMaster } from '../build/JettonMaster/JettonMaster_JettonMaster';
import { JettonWallet } from '../build/JettonMaster/JettonMaster_JettonWallet';
import '@ton/test-utils';

function buildMetadata(): ReturnType<typeof beginCell>['endCell'] extends (...args: any[]) => infer R ? R : never {
    const dict = Dictionary.empty(Dictionary.Keys.BigUint(256), Dictionary.Values.Cell());
    const snake = (s: string) => beginCell().storeUint(0, 8).storeBuffer(Buffer.from(s, 'utf-8')).endCell();
    const key   = (s: string) => BigInt('0x' + sha256_sync(s).toString('hex'));
    dict.set(key('name'),        snake('Test Token'));
    dict.set(key('symbol'),      snake('TEST'));
    dict.set(key('decimals'),    snake('9'));
    dict.set(key('image'),       snake('https://example.com/logo.png'));
    dict.set(key('description'), snake('A test token'));
    return beginCell().storeUint(0, 8).storeDict(dict).endCell();
}

describe('JettonMaster', () => {
    let blockchain: Blockchain;
    let deployer: SandboxContract<TreasuryContract>;
    let jettonMaster: SandboxContract<JettonMaster>;

    beforeEach(async () => {
        blockchain = await Blockchain.create();
        deployer   = await blockchain.treasury('deployer');

        const walletCode = (await JettonWallet.fromInit(
            deployer.address, deployer.address, beginCell().endCell()
        )).init!.code;

        jettonMaster = blockchain.openContract(
            await JettonMaster.fromInit(deployer.address, buildMetadata(), walletCode)
        );

        const deployResult = await jettonMaster.send(
            deployer.getSender(),
            { value: toNano('0.05') },
            { $$type: 'Deploy', queryId: 0n }
        );

        expect(deployResult.transactions).toHaveTransaction({
            from: deployer.address,
            to:   jettonMaster.address,
            deploy: true,
            success: true,
        });
    });

    it('should deploy successfully', async () => {
        const data = await jettonMaster.getGetJettonData();
        expect(data.totalSupply).toBe(0n);
        expect(data.mintable).toBe(true);
        expect(data.adminAddress.toString()).toBe(deployer.address.toString());
    });

    it('should mint tokens to deployer', async () => {
        const mintAmount = toNano('1000');

        const walletAddress = await jettonMaster.getGetWalletAddress(deployer.address);

        const mintResult = await jettonMaster.send(
            deployer.getSender(),
            { value: toNano('0.1') },
            {
                $$type:     'Mint',
                queryId:    1n,
                to:         deployer.address,
                tonAmount:  toNano('0.05'),
                mintAmount: mintAmount,
            }
        );

        expect(mintResult.transactions).toHaveTransaction({
            from:    jettonMaster.address,
            to:      walletAddress,
            success: true,
        });

        const data = await jettonMaster.getGetJettonData();
        expect(data.totalSupply).toBe(mintAmount);
    });

    it('should reject mint from non-owner', async () => {
        const attacker = await blockchain.treasury('attacker');

        const result = await jettonMaster.send(
            attacker.getSender(),
            { value: toNano('0.1') },
            {
                $$type:     'Mint',
                queryId:    2n,
                to:         attacker.address,
                tonAmount:  toNano('0.05'),
                mintAmount: toNano('1000'),
            }
        );

        expect(result.transactions).toHaveTransaction({
            from:    attacker.address,
            to:      jettonMaster.address,
            success: false,
        });
    });
});

