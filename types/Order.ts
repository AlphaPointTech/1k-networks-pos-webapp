import OrderItem from "./OrderItem";
import Payment from "./Payment";
import Customer from "./Customer";

export enum OrderStatus {
    PENDING = "pending",
    CONFIRMED = "confirmed",
    FULFILLED = "fulfilled",
    CANCELLED = "cancelled",
    HOLD = "hold",
}

export enum OrderSource {
    POS = "pos",
    CUSTOMER = "customer",
}

export interface ShippingAddress {
    id: number,
    title: string,
    line_1: string,
    line_2: string,
    line_3: string,
    city: string,
    state: string,
    pincode: string,
    latitude: number,
    longitude: number
}

export default interface Order {
    id: string,
    ref_id: string,
    receipt_number?: number,
    invoice_number?: string,
    gstin?: string,
    shipping_address?: ShippingAddress,
    items: OrderItem[],
    modified_items: OrderItem[],
    note: string,
    customer: Customer,
    subtotal: number,
    discount: number,
    tax: number,
    rounded: number,
    total: number,
    paid: number,
    balance: number,
    payments: Payment[],
    created_at: number,
    invoiced_at: number,
    synced: 0 | 1,
    status: OrderStatus,
    delivery_mode?: string,
    return_item_ids?: number[],
    source: OrderSource,
    mall1k_order: boolean,
}
