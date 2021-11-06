import moment from 'moment';
import { v4 as uuidv4 } from 'uuid';
import AppAction from '../AppAction';
import Toolkit from "../../../utils/Toolkit";
import { OrderSource } from '../../../types/Order';
import Product, { PriceType } from '../../../types/Product';
import { ThunkyDispatch, GetState, ThunkyAction } from '../../store';
import CartItem, { CartItemExtras, CartItemSchema } from "../../../types/CartItem";
import OrderItem, { OrderItemStatus, OrderItemSource } from "../../../types/OrderItem";

const getPriceObj = (item: Omit<CartItem, keyof CartItemExtras>, priceType: PriceType) => {
    let price = { type: item.type, value: item.price };
    if (item.source == OrderItemSource.POS && item.status != OrderItemStatus.RETURNED && !item.dirty) {
        price = { type: PriceType.RETAIL, value: item.product.price };

        price = item.product.prices?.find(price => price.type == PriceType.RETAIL
            && price.min_quantity <= item.quantity
            && item.quantity <= price.max_quantity
            && (!price.valid_till || moment().unix() < price.valid_till)) ?? price;

        if (priceType == PriceType.WHOLESALE && item.product.settings?.wholesale?.enabled) {
            price = item.product.prices?.find(price => price.type == PriceType.WHOLESALE
                && price.min_quantity <= item.quantity
                && item.quantity <= price.max_quantity
                && (!price.valid_till || moment().unix() < price.valid_till)) ?? price;
        }
    }
    return price;
}

const build = (item: Omit<CartItem, keyof CartItemExtras>, priceType: PriceType): ThunkyAction<CartItem> => {
    return (dispatch: ThunkyDispatch, getState: GetState) => {
        const priceObj = getPriceObj(item, priceType);
        const price = priceObj.value;
        const discount = item.discounts.reduce((sum, itemRule) => sum + itemRule.discount, 0);
        const total = Toolkit.round(item.quantity * price - discount, 6);
        const totalTaxPercentage = item.product.taxes.reduce((sum, tax) => sum + tax.percentage, 0);
        const taxPerUnit = item.product.taxes.reduce((sum, tax) => sum + (tax.flat ?? 0), 0);
        const priceWithoutTax = (total - taxPerUnit * item.quantity) / (1 + (totalTaxPercentage / 100));
        const tax = Toolkit.round(total - priceWithoutTax, 6);
        const taxes = item.product.taxes.map((productTax) => {
            const flatTax = productTax.flat ?? 0;
            const taxValue = (flatTax * item.quantity) + (productTax.percentage * priceWithoutTax / 100);
            return {
                name: productTax.name,
                value: Toolkit.round(taxValue, 6),
                percentage: productTax.percentage,
                flat: flatTax
            };
        });

        const subtotal = total - tax + discount;
        const builtItem = {
            ...item, mrp: item.product.mrp, price, type: priceObj.type,
            total, subtotal, tax, taxes, discount, errors: {},
        };
        builtItem.errors = Toolkit.validate(CartItemSchema, builtItem);
        return builtItem;
    }
}

const modify = (items: CartItem[], newItem: CartItem, oldItem?: CartItem) => {
    if (newItem.quantity <= 0 && newItem.status != OrderItemStatus.RETURNED) {
        return items.filter(item => item.id != newItem.id);
    }
    if (oldItem && newItem.source == OrderItemSource.CUSTOMER) {
        const oldQuantity = oldItem.quantity;
        const newQuantity = newItem.quantity;
        const discounts = oldItem.discounts.map(obj => {
            return { ...obj, discount: (obj.discount / oldQuantity) * newQuantity };
        });
        newItem = { ...newItem, discounts };
    }
    const newItems = items.filter(item => item.id != newItem.id);
    return [newItem, ...newItems];
}

interface AddParams { quantity?: number, price?: number, parent_item?: OrderItem }
const add = (product: Product, status: OrderItemStatus, params: AddParams) => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const cart = getState().appState.cart;
        const moq = cart.type == PriceType.WHOLESALE ? product.settings?.wholesale?.moq : 1;
        let quantity = params.quantity || moq || 1;
        const parent_item = params.parent_item ? params.parent_item : null;
        let items = cart.items;
        let mItems = cart.modified_items;
        status = cart.source == OrderSource.POS ? status : OrderItemStatus.PENDING;
        const item = cart.items.find(item => item.product.id === product.id && item.status == status);
        const mItem = mItems.find(item => item.product.id === product.id);
        if (cart.source == OrderSource.POS) {
            const price = params.price || 0;
            const newItem: CartItem = item ? { ...item, quantity: item.quantity + 1 } : {
                id: uuidv4(), product, quantity, mrp: product.mrp, price, status,
                tax: 0, total: 0, subtotal: 0, discount: 0, errors: null, taxes: [], dirty: false,
                parent_item, discounts: [], source: OrderItemSource.POS, type: PriceType.RETAIL
            };
            items = modify(items, newItem, item);
        } else if (item || mItem) {
            const newItem = item || mItem;
            const max = (item?.quantity || 0) + (mItem?.quantity || 0);
            quantity = Math.min((item?.quantity || 0) + 1, max);
            if (mItem) {
                const mQuantity = mItem.quantity - 1;
                const mStatus = OrderItemStatus.CANCELLED;
                mItems = modify(mItems, { ...mItem, quantity: mQuantity, status: mStatus }, mItem);
            }
            items = modify(items, { ...newItem, quantity, status }, newItem);
        }
        const updatedCart = { ...cart, items, modified_items: mItems };
        await dispatch(AppAction.replaceCart(updatedCart));
    }
};

const update = (id: string, quantity: number, newPrice?: number) => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const cart = getState().appState.cart;
        const item = cart.items.find(item => item.id === id);
        const price = newPrice || item.price;
        let mItems = cart.modified_items;
        const dirty = (cart.source == OrderSource.POS && !!newPrice) || item.dirty;
        if (cart.source != OrderSource.POS) {
            const status = OrderItemStatus.CANCELLED;
            const mItem = cart.modified_items.find(mItem => mItem.id === id);
            const max = item.quantity + (mItem?.quantity || 0);
            quantity = quantity <= max ? quantity : max;
            mItems = modify(mItems, { ...item, quantity: max - quantity, status }, item);
        }
        const items = modify(cart.items, { ...item, quantity, price, dirty }, item);
        const updatedCart = { ...cart, items, modified_items: mItems };
        await dispatch(AppAction.replaceCart(updatedCart));
    }
};

const remove = (id: string) => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const cart = getState().appState.cart;
        const item = cart.items.find(item => item.id === id);
        let mItems = cart.modified_items;
        if (cart.source != OrderSource.POS) {
            const status = OrderItemStatus.CANCELLED;
            const mItem = mItems.find(mItem => mItem.id === id);
            const quantity = item.quantity + (mItem?.quantity || 0);
            mItems = modify(mItems, { ...item, quantity, status }, item);
        }
        const items = cart.items.filter(item => item.id != id);
        let updatedCart = { ...cart, items, modified_items: mItems };
        // Generate new cart when last item is removed so that it doesn't conflicts with parked cart
        updatedCart = items.length == 0 ? null : updatedCart;
        await dispatch(AppAction.replaceCart(updatedCart));
    }
};

export default { build, add, update, remove };
