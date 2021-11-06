import Page from '../layouts/Page';
import React, { useState, useEffect, useRef } from 'react';
import OrderDetail from '../components/orders/OrderDetail';
import OrderListItem from '../components/orders/OrderListItem';
import useOrders from '../hooks/useOrders';
import moment from 'moment';
import { DateRangePicker } from 'react-dates';
import Order, { OrderStatus, OrderSource } from '../types/Order';
import Router from 'next/router';
import useCart from '../hooks/useCart';
import { useDispatch } from 'react-redux';
import OrderAction from '../redux/actions/OrderAction';

const OrderPage = () => {
    const initialQuery = {
        page: 1, limit: 10, keyword: '', status: null, source: OrderSource.CUSTOMER,
        startDate: moment().startOf('month').unix(),
        endDate: moment().endOf('day').unix()
    };
    const { orders, query, setQuery, loading, hasMore, setOrders } = useOrders(initialQuery);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const itemsRef = useRef<HTMLDivElement>(null);
    const [focussedPicker, setFocussedPicker] = useState(null);
    const { loadOrder } = useCart();
    const dispatch = useDispatch();

    const accept = async (order: Order) => {
        await loadOrder(order);
        Router.push("/");
    };

    const reject = async (order: Order) => {
        const updatedOrder: Order = await dispatch(OrderAction.cancel(order)) as any;
        if (selectedOrder.id == updatedOrder.id) {
            setSelectedOrder(updatedOrder);
        }
        const updatedOrders = orders.map(order => updatedOrder.id == order.id ? updatedOrder : order);
        setOrders(updatedOrders);
    };

    const onDateRangeChange = ({ startDate, endDate }) => {
        const newQuery = { ...query, page: 1 };
        if (startDate) {
            newQuery.startDate = startDate.unix();
        }
        if (endDate) {
            newQuery.endDate = endDate.unix();
        }
        setQuery(newQuery);
    }

    const onStatusChange = (status: OrderStatus) => {
        setQuery({ ...query, status, page: 1 });
    }

    useEffect(() => {
        if (!loading && hasMore) {
            let isExecuted = false;
            itemsRef.current.onscroll = () => {
                if (!isExecuted) {
                    const scrollHeight = itemsRef.current.scrollHeight;
                    const visibleHeight = itemsRef.current.offsetHeight;
                    const neededOffset = 200;
                    if (itemsRef.current.scrollTop + neededOffset > scrollHeight - visibleHeight) {
                        isExecuted = true;
                        setQuery({ ...query, page: query.page + 1 });
                    }
                }
            };
        }
        return () => itemsRef.current.onscroll = null;
    }, [loading, hasMore]);

    return (
        <Page>
            <div className="grid gutter-between gutter-sm col grow">
                <div className="col-12 col-sm-6 flex">
                    <div className="grid vertical col grow">
                        <div className="grid gutter-between c-center">
                            <div>
                                <h1 className="lg bold">Orders</h1>
                            </div>
                            <div>
                                <DateRangePicker small
                                    displayFormat="Do MMM"
                                    isOutsideRange={() => false}
                                    startDate={moment.unix(query.startDate)}
                                    startDateId="orders-datepicker-start"
                                    endDate={moment.unix(query.endDate)}
                                    endDateId="orders-datepicker-end"
                                    onDatesChange={onDateRangeChange}
                                    focusedInput={focussedPicker}
                                    onFocusChange={focusedInput => setFocussedPicker(focusedInput)}
                                    minimumNights={0}
                                />
                            </div>
                        </div>
                        <div className="input-group mt-lg">
                            <div className="icon"><i className="fas fa-search"></i></div>
                            <input className="input input-sm"
                                value={query.keyword} placeholder="Search by invoice, customer"
                                onChange={(e) => setQuery({ ...query, page: 1, keyword: e.target.value })} />
                        </div>

                        <div className="grid gutter-md mt-md">
                            <div>
                                <span className="pointer tag p-sm bg-blue"
                                    onClick={() => onStatusChange(null)}>all</span>
                            </div>
                            <div>
                                <span className="pointer tag p-sm bg-yellow"
                                    onClick={() => onStatusChange(OrderStatus.PENDING)}>pending</span>
                            </div>
                            <div>
                                <span className="pointer tag p-sm bg-orange"
                                    onClick={() => onStatusChange(OrderStatus.HOLD)}>hold</span>
                            </div>
                            <div>
                                <span className="pointer tag p-sm bg-blue-dark"
                                    onClick={() => onStatusChange(OrderStatus.CONFIRMED)}>confirmed</span>
                            </div>
                            <div>
                                <span className="pointer tag p-sm bg-green"
                                    onClick={() => onStatusChange(OrderStatus.FULFILLED)}>fulfilled</span>
                            </div>
                            <div>
                                <span className="pointer tag p-sm bg-red"
                                    onClick={() => onStatusChange(OrderStatus.CANCELLED)}>cancelled</span>
                            </div>
                        </div>

                        <div className="mt-md col grow orders" ref={itemsRef}>
                            {
                                !(loading && query.page == 1) &&
                                orders.map(order =>
                                    <OrderListItem key={order.id} order={order} select={setSelectedOrder}
                                        isActive={order == selectedOrder} />
                                )
                            }
                            {
                                !loading && orders.length == 0 &&
                                <p className="sm">No matching orders found. Please try a different filter.</p>
                            }
                            <div className="center mt-md">
                                {loading && <i className="fas fa-sync fa-spin"></i>}
                                {/* {
                                    !loading && hasMore &&
                                    <button className="btn btn-sm btn-black"
                                        onClick={() => setQuery({ ...query, page: query.page + 1 })}>
                                        LOAD MORE
                                    </button>
                                } */}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-sm-6 flex">
                    <div className="flex vertical col grow">
                        <div className="xs order-details col grow p-md card">
                            {
                                selectedOrder &&
                                <OrderDetail order={selectedOrder} accept={accept} reject={reject} />
                            }
                        </div>
                    </div>
                </div>
            </div>
        </Page>
    );
}

export default OrderPage;
