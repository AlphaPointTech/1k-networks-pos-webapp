import { AppActionTypes } from "../ActionTypes";
import AppApi from "../../apis/AppApi";
import Toolkit from "../../utils/Toolkit";
import { ModalName } from "../../components/ModalManager";
import DB from "../../utils/database/DB";
import { SyncName, SyncStatus } from "../../types/Sync";
import OrderAction from "./OrderAction";
import ProductAction from "./ProductAction";
import CustomerAction from "./CustomerAction";
import Storage, { StorageKey } from "../../utils/Storage";
import moment from "moment";
import RuleAction from "./RuleAction";
import Cart from "../../types/Cart";
import CartAction from "./cart/CartAction";
import { RootState, ThunkyDispatch, GetState, ThunkyAction } from "../store";
import Store from "../../types/Store";

const initialize = (): ThunkyAction<Promise<any>> => {
    return async (dispatch, getState) => {
        const token = Storage.get(StorageKey.TOKEN, null);
        const user = Storage.get(StorageKey.USER, null);
        const store = Storage.get(StorageKey.STORE, null);
        const syncs = Storage.get(StorageKey.SYNCS, {});
        const cart = CartAction.fresh();
        const payload = { token, user, store, syncs, cart };
        dispatch({ type: AppActionTypes.INITIALIZE, payload });
        if (token) {
            dispatch(sync());
        }
    }
}

const displayMessage = (text: string, isError: boolean, milliseconds: number = 3000) => {
    return { type: AppActionTypes.DISPLAY_MESSAGE, payload: { text, isError, milliseconds } };
}

const sync = (): ThunkyAction<Promise<any>> => {
    return async (dispatch, getState) => {
        await dispatch(OrderAction.syncToServer());
        await dispatch(ProductAction.syncFromServer());
        await dispatch(OrderAction.syncFromServer());
        await dispatch(CustomerAction.syncFromServer());
        await dispatch(RuleAction.syncFromServer());
        await dispatch(syncStoreFromServer());
    }
}

const switchModal = (name: ModalName, data: any = {}) => {
    return { type: AppActionTypes.MODAL_SWITCH, payload: { name, data } };
}

const sendOtp = ({ mobile }): ThunkyAction => {
    mobile = "+91" + mobile;
    return async (dispatch, getState) => {
        const apiProps = Toolkit.mapStateToApiProps(getState());
        await new AppApi(apiProps).sendOtp({ mobile })
            .then(response => {
                dispatch({ type: AppActionTypes.DISPLAY_MESSAGE, payload: { text: "OTP Sent successfully.", isError: false } });
            })
            .catch(error => {
                const {data} = error.response;
                let text = "UUnable to send OTP. Please enter correct mobile."
                
                if (data && data.message) {
                    text = data.message;
                }

                dispatch({ type: AppActionTypes.DISPLAY_MESSAGE, payload: { text, isError: true } });
            });
    };
}

const login = ({ mobile, otp }): ThunkyAction => {
    mobile = "+91" + mobile;
    return async (dispatch, getState) => {
        const apiProps = Toolkit.mapStateToApiProps(getState());
        await new AppApi(apiProps).login({ mobile, otp })
            .then(response => {
                const result = response.data;
                Storage.set(StorageKey.TOKEN, result.token);
                Storage.set(StorageKey.USER, result.data);
                Storage.set(StorageKey.STORE, result.data.store);
                Storage.set(StorageKey.LAST_RECEIPT, result.data.store.settings.receipt_number);
                dispatch({ type: AppActionTypes.LOGIN_SUCCESS, payload: result });
                dispatch(sync());
            })
            .catch(error => {
                const {data} = error.response;
                let text = "Unable to login. Please enter correct credentials."
                
                if (data && data.message) {
                    text = data.message;
                }

                dispatch({ type: AppActionTypes.DISPLAY_MESSAGE, payload: { text, isError: true } });
            });
    };
}

const logout = () => {
    return async (dispatch, getState) => {
        const exists = await DB.orders.where("synced").equals(0).first();
        if (exists) {
            dispatch(displayMessage("Cannot logout. Unsynced orders present", true));
        } else {
            Storage.clear();
            await DB.delete();
            location.reload(true);
        }
    };
}

const syncStoreFromServer = () => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        const rootState = getState();
        const apiProps = Toolkit.mapStateToApiProps(getState());
        const sync = rootState.appState.syncs[SyncName.STORE];
        if (!sync || sync.status !== SyncStatus.IN_PROGRESS) {
            try {
                dispatch(updateSync(SyncName.STORE, SyncStatus.IN_PROGRESS));
                const response = await new AppApi(apiProps).fetchStore();
                const store: Store = response.data.data;
                Storage.set(StorageKey.STORE, store);
                dispatch({ type: AppActionTypes.STORE_UPDATE, payload: { store } });
                dispatch(updateSync(SyncName.STORE, SyncStatus.COMPLETED));
                if (parseFloat(process.env.NEXT_PUBLIC_APP_VERSION) < store.settings.min_app_version
                    && rootState.appState.cart.items.length == 0) {
                    location.reload();
                } else if (parseFloat(process.env.NEXT_PUBLIC_APP_VERSION) < store.settings.latest_app_version) {
                    const text = "New Version Available. Please refresh to update.";
                    dispatch(displayMessage(text, true, 20000));
                }
            } catch (error) {
                dispatch(updateSync(SyncName.STORE, SyncStatus.FAILED));
            }
        }
    };
}

const updateSync = (name: SyncName, status: SyncStatus, lastTimestamp?: number) => {
    return async (dispatch, getState) => {
        let syncs = (getState() as RootState).appState.syncs;
        let timestamp = syncs[name] ? syncs[name].timestamp : null;
        if (status == SyncStatus.COMPLETED) {
            timestamp = lastTimestamp ?? moment().unix();
        }
        syncs = { ...syncs, [name]: { name, status, timestamp } };
        const syncsToPersist = {};
        Object.keys(syncs).forEach(key => {
            syncsToPersist[key] = { ...syncs[key], status: SyncStatus.COMPLETED };
        });
        Storage.set(StorageKey.SYNCS, syncsToPersist);
        dispatch({ type: AppActionTypes.SYNC, payload: { syncs } });
    }
}

const replaceCart = (cart: Cart = null, rebuild: boolean = true) => {
    return async (dispatch: ThunkyDispatch, getState: GetState) => {
        cart = cart ? cart : CartAction.fresh();
        const updatedCart = rebuild ? await dispatch(CartAction.build(cart)) : cart;
        dispatch({ type: AppActionTypes.REPLACE_CART, payload: { cart: updatedCart } });
    }
}

export default {
    initialize, sync, updateSync, displayMessage,
    switchModal, sendOtp, login, logout, replaceCart,
    syncStoreFromServer
};
