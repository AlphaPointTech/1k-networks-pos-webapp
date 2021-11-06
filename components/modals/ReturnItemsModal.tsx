import Modal from "../../layouts/Modal";
import { ModalProps } from "../ModalManager";
import OrderItem from "../../types/OrderItem";
import Order from "../../types/Order";
import Product from "../../types/Product";
import { useState, FormEvent } from 'react';
import useCart from "../../hooks/useCart";
import Router from 'next/router';

interface Props extends ModalProps {
    items: OrderItem[],
    order: Order
}

interface ReturnItem {
    product: Product,
    quantity: number,
    price: number,
    parent_item: OrderItem
}

const Item = ({ item, addItem, removeItem, updateItemQty }) => {
    const [qty, setQty] = useState(item.allowed_return_qty);
    const [isEnabled, setIsEnabled] = useState(false);

    const toggleItem = () => {
        setIsEnabled(!isEnabled);
        (!isEnabled) ? addItem(item) : removeItem(item);
    }

    const changeItemQty = (value: string) => {
        const returnQty = parseFloat(value);
        setQty(value);
        updateItemQty(item, returnQty);
    }
    //TODO:: get available quantity for return basis item relation
    return (
        <div className="grid gutter-sm sm c-center mt-lg" key={item.product.id}>
            <div><input type="checkbox" onClick={() => toggleItem()} /></div>
            <div className="col grow">{item.product.name}</div>
            <div>
                <input name="quantity" className="input input-xs" type="number" value={qty} max={item.allowed_return_qty}
                    onChange={(e) => changeItemQty(e.target.value)} disabled={!isEnabled} />
            </div>
        </div>
    );
}

const ReturnItemsModal = ({ complete, items, order }: Props) => {
    const { addReturnItem, updateCustomer } = useCart();
    const [returnItems, setReturnItems] = useState([]);

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        if (returnItems.length) {
            for (const returnItem of returnItems) {
                await addReturnItem(returnItem.product, returnItem.quantity, returnItem.price, returnItem.parent_item);
            }
            updateCustomer(order.customer);
            complete();
            Router.push('/');
        }
    }

    const addItem = (item: OrderItem) => {
        const discountPerUnit = item.discount / item.quantity;
        const newItem = { product: item.product, quantity: item.quantity, price: item.price - discountPerUnit, parent_item: item };
        setReturnItems(returnItems => [...returnItems, newItem]);
    }

    const removeItem = (item: OrderItem) => {
        const items = returnItems.filter((returnItem: ReturnItem) => returnItem.product != item.product);
        setReturnItems(items);
    }

    const updateItemQty = (item: OrderItem, quantity: number) => {
        const items = returnItems.map((returnItem: ReturnItem) => {
            if (returnItem.product == item.product) {
                return { ...returnItem, quantity: quantity }
            }
            return returnItem;
        });
        setReturnItems(items);
    }

    return (
        <Modal>
            <h1 className="title">Return Items</h1>
            <div className="mt-xs xs">Choose items with desired quantity to return. Your items will be added to existing cart.</div>
            <form onSubmit={submit}>
                {items.map(item => <Item item={item} key={item.product.id + item.status} addItem={addItem} updateItemQty={updateItemQty} removeItem={removeItem} />)}
                <div className="right mt-lg"><button className="btn btn-sm btn-green" type="submit" disabled={!returnItems.length}>Return</button></div>
            </form>
        </Modal>
    );
};

export default ReturnItemsModal;
