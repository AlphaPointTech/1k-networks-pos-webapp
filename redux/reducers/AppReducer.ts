import User from "../../types/User";
import { AppActionTypes } from "../ActionTypes";
import { ModalName } from "../../components/ModalManager";
import Sync, { SyncName } from "../../types/Sync";
import Store from "../../types/Store";
import Cart from "../../types/Cart";

export interface AppState {
    name: string,
    store: Store,
    token: string,
    user: User,
    cart: Cart,
    modal?: {
        name: ModalName,
        data: {
            [key: string]: any
        }
    },
    message?: { text: string, isError: boolean, milliseconds: number },
    syncs: { [key in SyncName]?: Sync },
    isInitialized: boolean
}

const initialState = {
    name: "NiyoPOS",
    store: null,
    token: null,
    user: null,
    modal: null,
    cart: null,
    syncs: {},
    isInitialized: false
};

const initialize = (state: AppState, action) => {
    const payload = action.payload;
    return {
        ...state,
        isInitialized: true,
        token: payload.token,
        store: payload.store,
        user: payload.user,
        syncs: payload.syncs,
        cart: payload.cart
    };
};

const updateSyncs = (state: AppState, action): AppState => {
    const { syncs } = action.payload;
    return { ...state, syncs };
};

const updateMessage = (state: AppState, action): AppState => {
    const { text, isError, milliseconds } = action.payload;
    return { ...state, message: text ? { text, isError, milliseconds } : null };
};

const switchModal = (state: AppState, action) => {
    const payload = action.payload;
    return {
        ...state,
        modal: payload.name ? payload : null
    };
};

const updateUser = (state: AppState, action) => {
    const payload = action.payload;
    return {
        ...state,
        user: payload.data,
        token: payload.token,
        store: payload.data.store
    };
};

const updateStore = (state: AppState, action) => {
    const { store } = action.payload as { store: Store };
    return { ...state, store };
};

const replaceCart = (state: AppState, action) => {
    const payload = action.payload;
    return { ...state, cart: payload.cart };
}

export default (state: AppState, action): AppState => {
    const map: { [key: string]: (state: AppState, action) => AppState } = {
        [AppActionTypes.INITIALIZE]: initialize,
        [AppActionTypes.SYNC]: updateSyncs,
        [AppActionTypes.DISPLAY_MESSAGE]: updateMessage,
        [AppActionTypes.MODAL_SWITCH]: switchModal,
        [AppActionTypes.LOGIN_SUCCESS]: updateUser,
        [AppActionTypes.REPLACE_CART]: replaceCart,
        [AppActionTypes.STORE_UPDATE]: updateStore,
    };
    const reducer = map[action.type];
    return reducer ? reducer(state, action) : state || initialState;
}
