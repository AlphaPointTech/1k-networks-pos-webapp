export enum PaymentMethod {
    CASH = "cash",
    CARD = "card",
    WALLET = "wallet",
    UPI = "upi",
    ONLINE = "online"
}

export default interface Payment {
    method: PaymentMethod,
    value: number
}
