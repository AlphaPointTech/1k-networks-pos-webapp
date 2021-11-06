import Link from "./Link";
import Order, { OrderStatus, OrderSource } from "../types/Order";
import moment from "moment";
import useOrders from "../hooks/useOrders";

const Sidebar = ({ }) => {
  const initialQuery = {
    page: 1,
    limit: 10,
    keyword: "",
    status: OrderStatus.PENDING,
    source: OrderSource.CUSTOMER,
    startDate: moment().startOf("month").unix(),
    endDate: moment().endOf("day").unix(),
  };
  const { orders } = useOrders(initialQuery);

  return (
    <div className="sidebar white">
      <div className="grid vertical gutter-between h-full">
        <div>
          <Link href="/">
            <div className="center pv-md">
              <i className="fas fa-cash-register"></i>
              <div className="xs mt-xs">SELL</div>
            </div>
          </Link>
          <Link href="/orders">
            <div className="center pv-md">
              <i className="fas fa-book"></i>
              <div className="xs mt-xs">ORDERS</div>
            </div>
          </Link>
          <Link href="/app-orders">
            <div className="center pv-md">
              {orders.length > 0 && (
                <span className="sidebar-alert-dot">
                  {orders.length > 9 ? "9+" : orders.length}
                </span>
              )}
              <i className="fas fa-book"></i>
              <div className="xs mt-xs">APP ORDERS</div>
            </div>
          </Link>
          <Link href="/reports">
            <div className="center pv-md">
              <i className="fas fa-grin-stars"></i>
              <div className="xs mt-xs">Reports</div>
            </div>
          </Link>
          <Link href="/info">
            <div className="center pv-md">
              <i className="fas fa-info-circle"></i>
              <div className="xs mt-xs">Info</div>
            </div>
          </Link>
          <Link href="/support">
            <div className="center pv-md">
              <i className="fas fa-question-circle"></i>
              <div className="xs mt-xs">Support</div>
            </div>
          </Link>
        </div>
        <div className="center xs yellow semi-bold">
            <div className="">v{process.env.NEXT_PUBLIC_APP_VERSION}</div>
            <div className="">[ {process.env.APP_HASH} ]</div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
