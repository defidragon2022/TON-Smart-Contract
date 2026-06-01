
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
