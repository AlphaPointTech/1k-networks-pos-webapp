import { useState, useEffect } from "react";
import DB from "../utils/database/DB";
import Order, { OrderStatus, OrderSource } from "../types/Order";

interface Query {
    page: number,
    limit: number,
    keyword: string,
    startDate: number,
    endDate: number,
    status: OrderStatus | null,
    source: OrderSource | null
}

const getFromLocal = async (query: Query) => {
    const offset = (query.page - 1) * query.limit;
    const ordersQuery = DB.orders.orderBy('created_at').reverse();
    const regex = new RegExp(`.*${query.keyword.toLowerCase()}.*`, 'g');
    ordersQuery.filter((order) => {
        let isMatched = query.startDate <= order.created_at && order.created_at <= query.endDate;
        if (query.status) {
            isMatched = isMatched && order.status == query.status;
        }
        if(query.source) {
            isMatched = isMatched && order.source == OrderSource.CUSTOMER;
        }
        if (query.keyword) {
            let match = order.ref_id.match(regex);
            if(order.invoice_number) {
                match = match || order.invoice_number.match(regex);
            }
            if (order.customer) {
                match = match || order.customer.mobile.match(regex);
                // match = match || order.customer.email && order.customer.email.match(regex);
                match = match || order.customer.first_name && order.customer.first_name.match(regex);
                match = match || order.customer.last_name && order.customer.last_name.match(regex);
            }
            isMatched = isMatched && !!match;
        }
        return isMatched;
    });
    return await ordersQuery.offset(offset).limit(query.limit).toArray();
}

const useOrders = (initialQuery: Query) => {
    const [query, setQuery] = useState<Query>(initialQuery);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const loadOrders = async (query: Query) => {
        setLoading(true);
        const results = await getFromLocal(query);
        setHasMore(results.length == query.limit);
        if (query.page > 1) {
            setOrders((orders) => [...orders, ...results]);
        } else {
            setOrders(results);
        }
        setLoading(false);
    }

    useEffect(() => {
        const timer = setTimeout(() => { loadOrders(query) }, 200);
        return () => clearTimeout(timer);
    }, [query]);

    return { orders, query, setQuery, loading, hasMore, setOrders };
}

export default useOrders;
