import React from 'react';
import Print from "./Print";
import Order from "../types/Order";
import {OrderItemStatus} from "../types/OrderItem";
import Storage, { StorageKey } from "../utils/Storage";
import Toolkit from "../utils/Toolkit";
import OrderHelper from "../utils/OrderHelper";
import moment from "moment";

interface Props {
    order: Order,
    hidden?: boolean
}

const ReceiptFormat = ({ order, hidden = true }: Props) => {
    const store = Storage.get(StorageKey.STORE, null);
    let mrpTotal = 0;
    let fulfilledTotal = 0;
    let taxBreakup = [];
    let appliedOffers = [];

    order.items.filter(item => item.status == OrderItemStatus.FULFILLED).forEach(item => {
        const priceExclTaxes = item.subtotal - item.discount;

        item.taxes.forEach(tax => {
            let exists = false;
            taxBreakup = taxBreakup.map(taxItem => {
                if (taxItem.percentage == tax.percentage && taxItem.name == tax.name) {
                    exists = true;
                    return { ...taxItem, onAmount: taxItem.onAmount + priceExclTaxes, value: taxItem.value + tax.value };
                }
                return taxItem;
            });
            if (!exists) {
                taxBreakup.push({ name: tax.name, percentage: tax.percentage, onAmount: priceExclTaxes, value: tax.value });
            }

        });

        item.discounts.filter(discount => discount.rule && discount.rule.type == "order").forEach(discount => {
            let exists = false;
            appliedOffers = appliedOffers.map(offer => {
                if(offer.id == discount.rule.id) {
                    exists = true;
                    return {...offer, value: offer.value + discount.discount};
                }
                return offer;
            });

            if(!exists) {
                appliedOffers.push({id: discount.rule.id, name: discount.rule.title,value: discount.discount});
            }
        })
    });

    return (
        <Print hidden={hidden}>
            <div className="center">
                <img src="/images/fill-text.png" alt="logo" style={{maxWidth: "75px"}} />
                <div className="semi-bold" style={{
                    fontSize: "larger"
                }}>1K Kirana Bazaar</div>
                <div>{store.name}</div>
                <div>{store.address}</div>
                <div>{store.city}, {store.state}</div>
                <div>Pincode: {store.pincode}</div>
                {store.mobile && <div>Mobile: {store.mobile}</div>}
                {store.gstin && <div>GSTIN: {store.gstin}</div>}
                <div className="bold mt-sm">Tax Invoice</div>
            </div>
            <div className="dash mt-sm"></div>
            <div className="mt-sm">Invoice No.: {order.invoice_number}</div>
            <div>Print Time: {moment().format('Do MMMM YYYY, h:mm a')}</div>
            {order.customer && <div>Customer: {(order.customer.first_name || "") + " " + (order.customer.last_name || "")}</div>}
            {store.gstin && order.gstin && <div>GSTIN: {order.gstin}</div>}
            {order.shipping_address && <div>Address: {OrderHelper.getAddressLine(order.shipping_address)}, {order.shipping_address.city} - {order.shipping_address.pincode}</div>}
            {order.customer && <div>Mobile: {order.customer.mobile}</div>}
            <div className="dash mt-sm"></div>
            <div className="mt-md">
                <div className="grid gutter-xs">
                    <div className="col-1">#</div>
                    <div className="col-4">Item</div>
                    <div className="col-1 center">Qty</div>
                    <div className="col-2 right">MRP</div>
                    <div className="col-2 right">Disc</div>
                    <div className="col-2 right">Total</div>
                    {order.items.map((item, index) => {
                        if(item.status != OrderItemStatus.RETURNED) {
                            const itemDiscount = item.product.mrp * item.quantity - item.total;
                            mrpTotal += (item.product.mrp * item.quantity);
                            fulfilledTotal += item.total;
                            return (
                                <React.Fragment key={item.product.id+item.status}>
                                    <div className="col-1">{++index}</div>
                                    <div className="col-4">{item.product.name}</div>
                                    <div className="col-1 center">{item.quantity}</div>
                                    <div className="col-2 right">{Toolkit.round(item.product.mrp, 2)}</div>
                                    <div className="col-2 right">{Toolkit.round(itemDiscount, 2)}</div>
                                    <div className="col-2 right">{Toolkit.formatCurrency(item.total)}</div>
                                </React.Fragment>
                            );
                        }
                        else {
                            return (
                                <React.Fragment key={item.product.id+item.status}>
                                    <div className="col-1">{++index}</div>
                                    <div className="col-4">{item.product.name} (Returned)</div>
                                    <div className="col-1 center">{item.quantity}</div>
                                    <div className="right col-6">{Toolkit.formatCurrency(item.total)}</div>
                                </React.Fragment>
                            );
                        }

                    })}
                </div>
            </div>
            <div className="dash mt-md"></div>
            <div className="mt-sm grid gutter-sm semi-bold">
                <div className="col-1"></div>
                <div className="col-4">Total</div>
                <div className="col-1 center">{order.items.filter(item => item.status == OrderItemStatus.FULFILLED).reduce((total, item) => total + item.quantity, 0)}</div>
                <div className="col-6 right">{Toolkit.formatCurrency(order.total)}</div>
            </div>
            <div className="dash mt-sm"></div>
            <div className="mt-sm right semi-bold">
                Your savings on MRP is {Toolkit.formatCurrency(mrpTotal - fulfilledTotal)}
            </div>
            {
                order.total < 0 &&
                <div className="right semi-bold mt-xs">
                    Your total refund is {Toolkit.formatCurrency(Math.abs(order.total))}
                </div>
            }
            <div className="gutter-between grid">
                <div>
                    <div>
                        <div>Payments</div>
                        {order.payments.map(payment => {
                            return (
                                <div key={payment.method+payment.value} className="upper">{payment.method} {payment.value < 0 ? "(Refund)" : ""} : {Toolkit.formatCurrency(payment.value)}</div>
                            );
                        })}
                    </div>
                    <div className="mt-sm">
                        <div>Applied Offers:</div>
                        {
                            appliedOffers.map(offer => {
                                return (
                                    <>
                                    <div>Offer: {offer.name}</div>
                                    <div>Discount: {Toolkit.formatCurrency(offer.value)}</div>
                                    </>
                                );
                            })
                        }
                    </div>
                </div>
                <div>
                    {taxBreakup.map(item => {
                        return (
                            <div className="right mt-xs" key={item.name + item.percentage}>
                                {item.name + " " + item.percentage + "%"} on {Toolkit.formatCurrency(item.onAmount) + " = " + Toolkit.formatCurrency(item.value)}
                            </div>
                        );
                    })}
                </div>
            </div>
            <div className="center mt-md">Thank you for your visit!</div>
            <div className="center mt-md" style={{
                fontSize: "larger"
            }}>Download <span className="bold">1K Kirana</span> app to get additional discounts.</div>
            <br />
            <div className="center">
                <img src="/images/android-app-banner.png" alt="app-banner" style={{maxHeight: "40px"}} />
            </div>
        </Print>
    );
}

export default ReceiptFormat;
