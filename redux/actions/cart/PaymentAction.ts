import { PaymentMethod } from "../../../types/Payment";
import { GetState, ThunkyDispatch } from "../../store";
import AppAction from "../AppAction";
import Cart from "../../../types/Cart";

const add = (method: PaymentMethod, value: number) => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const cart = getState().appState.cart;
        let exists = false;
        const payments = cart.payments.map(payment => {
            if (payment.method == method && ((payment.value > 0 && value > 0) || (payment.value < 0 && value < 0))) {
                exists = true;
                return { ...payment, value: payment.value + value };
            }
            return payment;
        });
        if (!exists) {
            payments.push({ method: method, value: value });
        }
        const updatedCart: Cart = { ...cart, payments };
        await dispatch(AppAction.replaceCart(updatedCart));
    }
}

const remove = (method: PaymentMethod, value: number) => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const cart = getState().appState.cart;
        const payments = cart.payments.filter(payment => {
            if (payment.method == method && payment.value == value) {
                return false;
            }
            return true;
        });
        const updatedCart: Cart = { ...cart, payments };
        await dispatch(AppAction.replaceCart(updatedCart));
    }
}

const removeReturns = () => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const cart = getState().appState.cart;
        const payments = cart.payments.filter(payment => payment.value > 0);
        const updatedCart: Cart = { ...cart, payments };
        await dispatch(AppAction.replaceCart(updatedCart));
    }
}

export default { add, remove, removeReturns };