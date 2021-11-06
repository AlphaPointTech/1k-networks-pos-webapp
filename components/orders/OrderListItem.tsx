import moment from 'moment';
import Order, { OrderStatus } from '../../types/Order';
interface Props {
    order: Order,
    isActive: boolean,
    select: (order: Order) => any,
}
import { formatCurrency } from "../../utils/Toolkit";

const OrderListItem = ({ order, select, isActive }: Props) => {
    return (
        <div className={`${isActive ? "active" : ""} card bg-white p-md mt-sm order xs pointer ${order.synced == 0 ? "sync-error" : ""}`} onClick={() => select(order)}>
            <div className="grid gutter-between">
                <div className="flex c-center">
                    {order.ref_id} {order.invoice_number ? "/ " + order.invoice_number : ""} 
                    {order.mall1k_order ? <img src="/images/1kmall-logo.png" height="16px" className="ph-sm" /> : null}
                </div>
                <div>
                    <i className="far fa-clock"></i>&nbsp;
                    <span>{moment.unix(order.created_at).format("Do MMM YYYY hh:mm A")}</span>
                </div>
            </div>
            <div className="grid gutter-between mt-xs">
                <div className="bold sm">{formatCurrency(order.total)}</div>
                <div>Items: {order.status == OrderStatus.CANCELLED ? order.modified_items.length : order.items.length}</div>
            </div>
            <div className="grid gutter-between mt-xs">
                <div className="col">
                    {/* {order.synced == 0 && <span className="tag danger mr-xs"><i className="fas fa-sync-alt"></i></span>} */}
                    {order.balance <= 0 && <span className="tag mr-xs">Paid</span>}
                    {order.balance > 0 && <span className="tag bg-red">Unpaid</span>}
                </div>
                <div className="col">
                    {order.status == OrderStatus.CANCELLED && <span className="tag bg-red">cancelled</span>}
                    {order.status == OrderStatus.PENDING && <span className="tag bg-yellow">pending</span>}
                    {order.status == OrderStatus.CONFIRMED && <span className="tag bg-blue-dark">confirmed</span>}
                    {order.status == OrderStatus.FULFILLED && <span className="tag bg-green">fulfilled</span>}
                    {order.status == OrderStatus.HOLD && <span className="tag bg-orange">hold</span>}
                </div>
            </div>
        </div>
    );
}

export default OrderListItem;
