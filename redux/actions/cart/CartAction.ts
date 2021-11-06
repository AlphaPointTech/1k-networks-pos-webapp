import { v4 as uuidv4 } from 'uuid';
import Toolkit from '../../../utils/Toolkit';
import { OrderItemStatus, OrderItemSource } from '../../../types/OrderItem';
import { OrderStatus, OrderSource } from '../../../types/Order';
import Cart, { CartExtras, CartSchema } from '../../../types/Cart';
import { ThunkyDispatch, GetState, ThunkyAction } from '../../store';
import AppAction from '../AppAction';
import Customer from '../../../types/Customer';
import DB from '../../../utils/database/DB';
import CartProcessor from '../../../utils/brainiac/processors/CartProcessor';
import ItemAction from './ItemAction';
import CartItemProcessor from '../../../utils/brainiac/processors/CartItemProcessor';
import CartItem from '../../../types/CartItem';
import { PriceType } from '../../../types/Product';

const fresh = (): Cart => {
    return {
        id: uuidv4(), items: [], modified_items: [], note: '', type: PriceType.RETAIL,
        discount: 0, discount_value: 0, discount_percentage: 0, discount_format: "value",
        quantity: 0, subtotal: 0, tax: 0, rounded: 0, total: 0, paid: 0, balance: 0,
        payments: [], source: OrderSource.POS, status: OrderStatus.CONFIRMED, blacklist_rules: [], errors: {}
    };
}

const compute = (cart: Omit<Cart, keyof CartExtras>): ThunkyAction<Cart> => {
    return (dispatch: ThunkyDispatch, getState: GetState) => {
        const items = cart.items.map(item => dispatch(ItemAction.build(item, cart.type)));
        const mItems = cart.modified_items.map(item => dispatch(ItemAction.build(item, cart.type)));
        let total = 0, subtotal = 0, tax = 0, discount = 0, quantity = 0, rounded = 0;
        items.forEach(item => {
            if ([OrderItemStatus.PENDING, OrderItemStatus.CONFIRMED].includes(item.status)) {
                quantity += item.quantity;
            }
            subtotal += item.subtotal;
            tax += item.tax;
            discount += item.discount;
            total += item.total;
        });
        subtotal = Toolkit.round(subtotal, 6);
        tax = Toolkit.round(tax, 6);
        discount = Toolkit.round(discount, 6);
        total = Toolkit.round(total, 6);
        rounded = Toolkit.round(total, 0) - total;
        total = total + rounded;
        const paid = cart.payments.reduce((sum, payment) => sum + payment.value, 0);
        const balance = total - paid;
        return {
            ...cart, items, modified_items: mItems, quantity,
            subtotal, tax, total, paid, balance, discount, rounded, errors: {}
        };
    }
}

const applyRules = (cart: Cart): ThunkyAction<Promise<Cart>> => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        let updatedCart = { ...cart };
        updatedCart = await CartItemProcessor.execute(updatedCart);
        updatedCart = dispatch(compute(updatedCart));
        console.log("After Item Rules Applied", updatedCart);
        updatedCart = await CartProcessor.execute(updatedCart);
        updatedCart = dispatch(compute(updatedCart));
        console.log("After Cart Rules Applied", updatedCart);
        return updatedCart;
    }
}

const applyAdditionalDiscount = (cart: Cart): ThunkyAction<Promise<Cart>> => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        let discountValue = cart.discount_value;
        let discountPercentage = cart.discount_percentage;
        if (discountValue > 0 || discountPercentage > 0) {
            const total = cart.total;
            if (cart.discount_format == "percentage") {
                discountValue = Toolkit.round(discountPercentage * total / 100, 6);
            } else {
                discountPercentage = Toolkit.round(discountValue * 100 / total, 6);
            }
            const items = cart.items.map(item => {
                if ([OrderItemStatus.PENDING, OrderItemStatus.CONFIRMED].includes(item.status)
                    && item.source != OrderItemSource.OFFER) {
                    const discount = discountValue * item.total / total;
                    const discounts = item.discounts;
                    discounts.push({ discount, rule: null });
                    return dispatch(ItemAction.build({ ...item, discounts }, cart.type));
                }
                return item;
            });
            return dispatch(compute({ ...cart, items, discount_value: discountValue, discount_percentage: discountPercentage }));
        }
        return cart;
    }
}

const build = (cart: Omit<Cart, keyof CartExtras>): ThunkyAction<Promise<Cart>> => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        let updatedCart: Cart;
        console.log("Building Cart", cart);
        const store = getState().appState.store;
        if (cart.source == OrderSource.POS) {
            const priceType = store.settings.wholesaling && cart.customer?.settings?.wholesaling ? cart.type : PriceType.RETAIL;
            const items = cart.items.filter(item => item.source != OrderItemSource.OFFER)
                .map(item => ({ ...item, discounts: [], dirty: priceType == PriceType.WHOLESALE ? false : item.dirty }));
            updatedCart = dispatch(compute({ ...cart, items, type: priceType }));
            if (updatedCart.items.length > 0 && updatedCart.type != PriceType.WHOLESALE) {
                updatedCart = await dispatch(applyRules(updatedCart));
                updatedCart = await dispatch(applyAdditionalDiscount(updatedCart));
            }
        } else {
            updatedCart = dispatch(compute({ ...cart }));
        }
        updatedCart.errors = Toolkit.validate(CartSchema, updatedCart, { context: { settings: store.settings } });
        console.log("Final Cart", updatedCart);
        return updatedCart;
    }
};

const updateNote = (note: string) => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const cart = getState().appState.cart;
        await dispatch(AppAction.replaceCart({ ...cart, note }, false));
    }
}

const updateDiscount = (discount: number, format: "percentage" | "value") => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const cart = getState().appState.cart;
        const updatedCart: Cart = {
            ...cart,
            discount_format: format,
            discount_value: discount,
            discount_percentage: discount
        };
        await dispatch(AppAction.replaceCart(updatedCart));
    }
}

const updateCustomer = (customer: Customer) => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const rootState = getState();
        const cart = rootState.appState.cart;
        const updatedCart: Cart = { ...cart, customer };
        await dispatch(AppAction.replaceCart(updatedCart));
    }
}

const setType = (wholesaling: boolean) => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const { cart, store } = getState().appState;
        const canWholesale = store.settings.wholesaling && cart.customer?.settings?.wholesaling;
        const priceType = canWholesale && wholesaling ? PriceType.WHOLESALE : PriceType.RETAIL;
        const updatedCart: Cart = { ...cart, type: priceType };
        await dispatch(AppAction.replaceCart(updatedCart));
    }
}

const blacklistRule = (item: CartItem) => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        if (item.source == OrderItemSource.OFFER) {
            const cart = getState().appState.cart;
            const blacklistRules = [...cart.blacklist_rules];
            item.discounts.forEach(discount => {
                if (discount.rule) {
                    blacklistRules.push(discount.rule.id);
                }
            });
            const updatedCart: Cart = { ...cart, blacklist_rules: blacklistRules };
            await dispatch(AppAction.replaceCart(updatedCart));
        }
    }
}

const discard = (): ThunkyAction<Promise<any>> => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const cart = getState().appState.cart;
        await DB.carts.delete(cart.id);
        dispatch(AppAction.replaceCart());
    };
}

const save = (): ThunkyAction<Promise<any>> => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const cart = getState().appState.cart;
        await DB.carts.put(cart);
    };
}

export default {
    fresh, build, discard, save, blacklistRule,
    updateNote, updateDiscount, updateCustomer, setType
};
