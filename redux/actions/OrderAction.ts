import DB from "../../utils/database/DB";
import Toolkit from "../../utils/Toolkit";
import OrderApi from "../../apis/OrderApi";
import AppActions from "./AppAction";
import { SyncName, SyncStatus } from "../../types/Sync";
import moment from "moment";
import Storage, { StorageKey } from "../../utils/Storage";
import Cart from "../../types/Cart";
import Order, { OrderStatus } from "../../types/Order";
import { RootState, ThunkyAction } from "../store";
import OrderMapper from "../../mappers/OrderMapper";
import { OrderItemStatus } from "../../types/OrderItem";

const syncToServer = (): ThunkyAction<Promise<any>> => {
    return async (dispatch, getState) => {
        const sync = getState().appState.syncs[SyncName.ORDER_LOCAL];
        if (!sync || sync.status !== SyncStatus.IN_PROGRESS) {
            try {
                dispatch(AppActions.updateSync(SyncName.ORDER_LOCAL, SyncStatus.IN_PROGRESS));
                const limit = 10;
                let hasMore = false;
                do {
                    const orders = await DB.orders.where("synced").equals(0).limit(limit).sortBy('created_at');
                    if (orders.length > 0) {
                        const apiProps = Toolkit.mapStateToApiProps(getState());
                        const response = await new OrderApi(apiProps).createOrUpdate({ orders });
                        const results = response.data.data;
                        const syncedOrders = results.map(syncedOrder => {
                            syncedOrder.synced = 1;
                            return syncedOrder;
                        });
                        await DB.orders.bulkPut(syncedOrders);
                    }
                    hasMore = orders.length == limit;
                } while (hasMore);
                dispatch(AppActions.updateSync(SyncName.ORDER_LOCAL, SyncStatus.COMPLETED));
            } catch (error) {
                dispatch(AppActions.updateSync(SyncName.ORDER_LOCAL, SyncStatus.FAILED));
            }
        }
    };
}

const syncFromServer = (): ThunkyAction<Promise<any>> => {
    return async (dispatch, getState) => {
        const sync = getState().appState.syncs[SyncName.ORDER_SERVER];
        if (!sync || sync.status !== SyncStatus.IN_PROGRESS) {
            try {
                dispatch(AppActions.updateSync(SyncName.ORDER_SERVER, SyncStatus.IN_PROGRESS));
                const apiProps = Toolkit.mapStateToApiProps(getState());
                let page = 0;
                let totalPages = 1;
                const per_page = 100;
                const timestamp = sync ? sync.timestamp : null;
                let lastUpdatedAt = 0;
                do {
                    page++;
                    const response = await new OrderApi(apiProps).fetch({ page, per_page, timestamp });
                    totalPages = response.data.meta.last_page;
                    const orders: Order[] = [];
                    //Note: Incase of race condition we can wrap primaryKeys and bulkPut into a transaction
                    const unsyncedOrderIDs = await DB.orders.where('synced').equals(0).primaryKeys();
                    for (const order of response.data.data) {
                        if (!unsyncedOrderIDs.includes(order.id)) {
                            orders.push({ ...order, synced: 1 });
                        }
                    }
                    await DB.orders.bulkPut(orders);
                    lastUpdatedAt = Math.max(response.data.last_updated_at, lastUpdatedAt);
                } while (page < totalPages);
                dispatch(AppActions.updateSync(SyncName.ORDER_SERVER, SyncStatus.COMPLETED, lastUpdatedAt));
            } catch (error) {
                dispatch(AppActions.updateSync(SyncName.ORDER_SERVER, SyncStatus.FAILED));
            }
        }
    };
}

const confirm = (cart: Cart): ThunkyAction<Promise<Order>> => {
    return async (dispatch, getState: () => RootState) => {
        await DB.carts.delete(cart.id);
        const order = OrderMapper.fromCart(cart);
        order.items = order.items.map(item => {
            if (item.status == OrderItemStatus.PENDING) {
                return { ...item, status: OrderItemStatus.CONFIRMED };
            }
            return item;
        });
        order.status = OrderStatus.CONFIRMED;
        await DB.orders.put(order);
        return order;
    };
}

const create = (cart: Cart): ThunkyAction<Promise<Order>> => {
    return async (dispatch, getState: () => RootState) => {
        const rootState = getState();
        const store = rootState.appState.store;
        const lastReceipt = Storage.get(StorageKey.LAST_RECEIPT, 0);
        await DB.carts.delete(cart.id);
        const order = OrderMapper.fromCart(cart);
        const random = moment().unix() + Math.floor(Math.random() * 9) + 1;
        if (!order.ref_id) {
            order.ref_id = `O1K-${store.id}-${random}`;
        }
        order.items = order.items.map(item => {
            if (item.status == OrderItemStatus.CONFIRMED) {
                return { ...item, status: OrderItemStatus.FULFILLED };
            }
            return item;
        });
        order.status = OrderStatus.FULFILLED;
        order.receipt_number = lastReceipt + 1;
        order.invoice_number = store.settings.invoice_format.replace("<receipt_number>", order.receipt_number.toString());
        Storage.set(StorageKey.LAST_RECEIPT, order.receipt_number);
        await DB.orders.put(order);
        return order;
    };
}

const cancel = (order: Order): ThunkyAction<Promise<Order>> => {
    return async (dispatch, getState: () => RootState) => {
        //TODO: Probably recalculation is needed in this case to fix values or decide what to do
        const updatedOrder: Order = {
            ...order,
            synced: 0,
            status: OrderStatus.CANCELLED
        }
        order.modified_items = order.items.map(item => {
            return { ...item, status: OrderItemStatus.CANCELLED };
        });
        order.items = [];
        await DB.orders.put(updatedOrder);
        return updatedOrder;
    };
}

export default { syncToServer, syncFromServer, confirm, create, cancel };
