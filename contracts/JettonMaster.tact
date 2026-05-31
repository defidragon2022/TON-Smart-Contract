
import "@stdlib/deploy";


message(0x178d4519) InternalTransfer {
    queryId:          Int as uint64;
    amount:           Int as coins;
    from:             Address;
    responseAddress:  Address?;
    forwardTonAmount: Int as coins;
    forwardPayload:   Slice as remaining;
}

message(0x7362d09c) TransferNotification {
    queryId:        Int as uint64;
    amount:         Int as coins;
    from:           Address;
    forwardPayload: Slice as remaining;
}

message(0xd53276db) Excesses {
    queryId: Int as uint64;
}

message(0x7bdd97de) BurnNotification {
    queryId:         Int as uint64;
    amount:          Int as coins;
    sender:          Address;
    responseAddress: Address?;
}


message Mint {
    queryId:    Int as uint64;
    to:         Address;
    tonAmount:  Int as coins;
    mintAmount: Int as coins;
}

message ChangeOwner {
    queryId:  Int as uint64;
    newOwner: Address;
}

message ChangeContent {
    queryId: Int as uint64;
    content: Cell;
}


struct JettonData {
    totalSupply:  Int as coins;
    mintable:     Bool;
    adminAddress: Address;
    content:      Cell;
    walletCode:   Cell;
}


contract JettonMaster with Deployable {

    totalSupply: Int as coins;
    owner:       Address;
    content:     Cell;       
    walletCode:  Cell;

    init(owner: Address, content: Cell, walletCode: Cell) {
        self.totalSupply = 0;
        self.owner       = owner;
        self.content     = content;
        self.walletCode  = walletCode;
    }

    fun getWalletAddress(ownerAddress: Address): Address {
        let init: StateInit = initOf JettonWallet(
            ownerAddress, myAddress(), self.walletCode
        );
        return contractAddress(init);
    }

    receive(msg: Mint) {
        require(sender() == self.owner, "Only owner can mint");
        require(msg.mintAmount > 0, "Amount must be positive");

        let walletInit: StateInit = initOf JettonWallet(
            msg.to, myAddress(), self.walletCode
        );

        send(SendParameters{
            to:    contractAddress(walletInit),
            value: msg.tonAmount,
            mode:  SendPayGasSeparately,
            code:  walletInit.code,
            data:  walletInit.data,
            body:  InternalTransfer{
                queryId:          msg.queryId,
                amount:           msg.mintAmount,
                from:             myAddress(),
                responseAddress:  self.owner,
                forwardTonAmount: 0,
                forwardPayload:   emptySlice()
            }.toCell()
        });

        self.totalSupply += msg.mintAmount;
    }

    receive(msg: BurnNotification) {
        let expectedWallet: Address = self.getWalletAddress(msg.sender);
        require(sender() == expectedWallet, "Invalid burn sender");
        self.totalSupply -= msg.amount;

        if (msg.responseAddress != null) {
            send(SendParameters{
                to:    msg.responseAddress!!,
                value: 0,
                mode:  SendRemainingValue | SendIgnoreErrors,
                body:  Excesses{ queryId: msg.queryId }.toCell()
            });
        }
    }

    receive(msg: ChangeOwner) {
        require(sender() == self.owner, "Only owner");
        self.owner = msg.newOwner;
    }

    receive(msg: ChangeContent) {
        require(sender() == self.owner, "Only owner");
        self.content = msg.content;
    }

    get fun get_jetton_data(): JettonData {
        return JettonData{
            totalSupply:  self.totalSupply,
            mintable:     true,
            adminAddress: self.owner,
            content:      self.content,
            walletCode:   self.walletCode
        };
    }

    get fun get_wallet_address(ownerAddress: Address): Address {
        return self.getWalletAddress(ownerAddress);
    }

    get fun total_supply(): Int     { return self.totalSupply; }
    get fun owner():        Address { return self.owner; }
}
