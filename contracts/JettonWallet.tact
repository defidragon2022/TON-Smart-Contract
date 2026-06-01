
import "./messages.tact";



message(0x0f8a7ea5) TokenTransfer {
    queryId:             Int as uint64;
    amount:              Int as coins;
    destination:         Address;
    responseDestination: Address?;
    customPayload:       Cell?;
    forwardTonAmount:    Int as coins;
    forwardPayload:      Slice as remaining;
}

message(0x595f07bc) TokenBurn {
    queryId:         Int as uint64;
    amount:          Int as coins;
    responseAddress: Address?;
}

struct WalletData {
    balance:    Int as coins;
    owner:      Address;
    master:     Address;
    walletCode: Cell;
}



contract JettonWallet {

    balance:    Int as coins;
    owner:      Address;
    master:     Address;
    walletCode: Cell;

    init(owner: Address, master: Address, walletCode: Cell) {
        self.balance    = 0;
        self.owner      = owner;
        self.master     = master;
        self.walletCode = walletCode;
    }

    fun getWalletAddress(ownerAddress: Address): Address {
        let init: StateInit = initOf JettonWallet(
            ownerAddress, self.master, self.walletCode
        );
        return contractAddress(init);
    }

    receive(msg: TokenTransfer) {
        require(sender() == self.owner, "Not your wallet");
        require(msg.amount > 0, "Amount must be positive");
        require(self.balance >= msg.amount, "Insufficient balance");

        self.balance -= msg.amount;

        let destInit: StateInit = initOf JettonWallet(
            msg.destination, self.master, self.walletCode
        );

        send(SendParameters{
            to:    contractAddress(destInit),
            value: 0,
            mode:  SendRemainingValue,
            code:  destInit.code,
            data:  destInit.data,
            body:  InternalTransfer{
                queryId:          msg.queryId,
                amount:           msg.amount,
                from:             self.owner,
                responseAddress:  msg.responseDestination,
                forwardTonAmount: msg.forwardTonAmount,
                forwardPayload:   msg.forwardPayload
            }.toCell()
        });
    }

    receive(msg: InternalTransfer) {
        let expectedSibling: Address = self.getWalletAddress(msg.from);
        require(
            sender() == self.master || sender() == expectedSibling,
            "Invalid transfer source"
        );

        self.balance += msg.amount;

        if (msg.forwardTonAmount > 0) {
            send(SendParameters{
                to:    self.owner,
                value: msg.forwardTonAmount,
                mode:  SendPayGasSeparately,
                body:  TransferNotification{
                    queryId:        msg.queryId,
                    amount:         msg.amount,
                    from:           msg.from,
                    forwardPayload: msg.forwardPayload
                }.toCell()
            });
        }

        if (msg.responseAddress != null) {
            send(SendParameters{
                to:    msg.responseAddress!!,
                value: 0,
                mode:  SendRemainingValue | SendIgnoreErrors,
                body:  Excesses{ queryId: msg.queryId }.toCell()
            });
        }
    }

    receive(msg: TokenBurn) {
        require(sender() == self.owner, "Not your wallet");
        require(msg.amount > 0, "Amount must be positive");
        require(self.balance >= msg.amount, "Insufficient balance");

        self.balance -= msg.amount;

        send(SendParameters{
            to:    self.master,
            value: 0,
            mode:  SendRemainingValue,
            body:  BurnNotification{
                queryId:         msg.queryId,
                amount:          msg.amount,
                sender:          self.owner,
                responseAddress: msg.responseAddress
            }.toCell()
        });
    }

    get fun balance():    Int     { return self.balance; }
    get fun owner():      Address { return self.owner; }
    get fun master():     Address { return self.master; }

    get fun get_wallet_data(): WalletData {
        return WalletData{
            balance:    self.balance,
            owner:      self.owner,
            master:     self.master,
            walletCode: self.walletCode
        };
    }
}
