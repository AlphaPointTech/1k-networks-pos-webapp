import { useSelector } from "react-redux";
import { RootState, useThunkyDispatch } from "../redux/store";
import Product from "../types/Product";
import { PaymentMethod } from "../types/Payment";
import Customer from "../types/Customer";
import OrderAction from "../redux/actions/OrderAction";
import Order from "../types/Order";
import CartMapper from "../mappers/CartMapper";
import OrderItem, { OrderItemStatus } from "../types/OrderItem";
import ItemAction from "../redux/actions/cart/ItemAction";
import CartAction from "../redux/actions/cart/CartAction";
import AppAction from "../redux/actions/AppAction";
import PaymentAction from "../redux/actions/cart/PaymentAction";
import CartItem from "../types/CartItem";

const mapRootState = (rootState: RootState) => {
    return { cart: rootState.appState.cart, store: rootState.appState.store };
}

const useCart = () => {
    const { cart, store } = useSelector(mapRootState);
    const dispatch = useThunkyDispatch();

    const addItem = async (product: Product, status: OrderItemStatus) => dispatch(ItemAction.add(product, status, {}));
    const removeItem = async (id: string) => dispatch(ItemAction.remove(id));

    const updateItem = async (id: string, quantity: number, price: number) => {
        await dispatch(ItemAction.update(id, quantity, price));
    }

    const updateItemQuantity = async (id: string, quantity: number) => {
        dispatch(ItemAction.update(id, quantity));
    }

    const updateNote = async (note: string) => dispatch(CartAction.updateNote(note));
    const updateDiscount = async (discount: number, format: "value" | "percentage") => {
        dispatch(CartAction.updateDiscount(discount, format))
    };
    const updateCustomer = async (customer: Customer) => dispatch(CartAction.updateCustomer(customer));

    const addPayment = async (method: PaymentMethod, value: number) => dispatch(PaymentAction.add(method, value));
    const removePayment = async (method: PaymentMethod, value: number) => dispatch(PaymentAction.remove(method, value));
    const removeReturnPayments = async () => dispatch(PaymentAction.removeReturns());

    const discard = async () => await dispatch(CartAction.discard());
    const park = async () => {
        await dispatch(CartAction.save());
        await dispatch(AppAction.replaceCart());
    }

    const complete = async (): Promise<Order> => {
        const order: Order = await dispatch(OrderAction.create(cart)) as any;
        await dispatch(AppAction.replaceCart());
        return order;
    }

    const addReturnItem = async (product: Product, quantity: number, price: number, parent_item: OrderItem) => {
        const params = { quantity: -quantity, price, parent_item };
        await dispatch(ItemAction.add(product, OrderItemStatus.RETURNED, params));
    }

    const loadOrder = async (order: Order) => {
        const cart = CartMapper.fromOrder(order);
        await dispatch(AppAction.replaceCart(cart));
    }

    const markConfirmed = async () => {
        const order: Order = await dispatch(OrderAction.confirm(cart)) as any;
        await loadOrder(order);
    }

    const blacklistRule = async (item: CartItem) => {
        await dispatch(CartAction.blacklistRule(item));
    }

    const canWholesale = () => {
        return store.settings.wholesaling && cart.customer?.settings?.wholesaling;
    }

    const setType = async (wholesaling: boolean) => {
        await dispatch(CartAction.setType(wholesaling));
    }

    return {
        cart, addItem, removeItem, updateItem, updateItemQuantity,
        updateNote, updateDiscount, updateCustomer, blacklistRule,
        addReturnItem, loadOrder, markConfirmed,
        addPayment, removePayment, removeReturnPayments,
        discard, park, complete, canWholesale, setType
    };
}

export default useCart;
