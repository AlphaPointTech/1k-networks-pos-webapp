import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Page from "../layouts/Page";
import { RootState } from "../redux/store";
import Toolkit from "../utils/Toolkit";
import DashboardApi from "../apis/DashboardApi";
import moment from "moment";
import { DateRangePicker } from "react-dates";

const mapRootState = (rootState: RootState) => {
  return { user: rootState.appState.user };
};

const getDiscountPercentage = (stats: any) => {
  if (stats.sale) {
    return Toolkit.round((stats.discount / (stats.sale + stats.discount)) * 100,2);
  }

  return 0;
};

const IndexPage = () => {
  const [dateRange, setDateRange] = useState({
    startDate: moment().startOf("day").unix(),
    endDate: moment().endOf("day").unix(),
  });
  const [stats, setStats] = useState(null);
  const rootState = useSelector((state: RootState) => state);
  const apiProps = Toolkit.mapStateToApiProps(rootState);
  const [focussedPicker, setFocussedPicker] = useState(null);

  const fetchStats = async (apiProps) => {
    const params = { fromDate: dateRange.startDate, toDate: dateRange.endDate };
    const response = await new DashboardApi(apiProps).stats(params);
    setStats(response.data);
  };

  const spinner = () => {
    return <i className="fas fa-spinner fa-spin"></i>;
  };

  useEffect(() => {
    fetchStats(apiProps);
    return () => {
      setStats(null);
    };
  }, [dateRange]);

  const onDateRangeChange = ({ startDate, endDate }) => {
    setDateRange({
      startDate: startDate.unix(),
      endDate: endDate.unix(),
    });
  };

  return (
    <Page>
      <div className="p-sm">
        <div className="grid gutter-between">
          <div>
            <h1 className="lg semi-bold">Welcome!</h1>
            <p className="mt-xs">Here's what happening to your store, today!</p>
          </div>
          <div>
            <DateRangePicker
              small
              displayFormat="Do MMM"
              isOutsideRange={() => false}
              startDate={moment.unix(dateRange.startDate)}
              startDateId="orders-datepicker-start"
              endDate={moment.unix(dateRange.endDate)}
              endDateId="orders-datepicker-end"
              onDatesChange={onDateRangeChange}
              focusedInput={focussedPicker}
              onFocusChange={(focusedInput) => setFocussedPicker(focusedInput)}
              minimumNights={0}
            />
          </div>
        </div>
        <div className="card p-lg mt-md">
          <div className="grid gutter-md center">
            <div className="col-12 col-sm-3">
              <div className="sm">SALE</div>
              <div className="lg semi-bold mt-sm">
                {stats && <>{Toolkit.formatCurrency(stats.sale)}</>}
                {!stats && spinner()}
              </div>
            </div>
            <div className="col-12 col-sm-3">
              <div className="sm">DISCOUNT</div>
              <div className="lg semi-bold mt-sm">
                {stats && (
                  <>
                    {Toolkit.formatCurrency(stats.discount, true, 0)}
                    <div className="xs">({getDiscountPercentage(stats)}%)</div>
                  </>
                )}
                {!stats && spinner()}
              </div>
            </div>
            <div className="col-12 col-sm-3">
              <div className="sm">ORDERS</div>
              <div className="lg semi-bold mt-sm">
                {stats && <>{stats.order_count}</>}
                {!stats && spinner()}
              </div>
            </div>
            <div className="col-12 col-sm-3">
              <div className="sm">CUSTOMERS</div>
              <div className="lg semi-bold mt-sm">
                {stats && <>{stats.customers}</>}
                {!stats && spinner()}
              </div>
            </div>
          </div>
        </div>

        <div className="card p-lg mt-md">
          <div className="grid gutter-md center">
            <div className="col-12 col-sm-3">
              <div className="sm">APP ORDERS</div>
              <div className="lg semi-bold mt-sm">
                {stats && <>{stats.app_orders}</>}
                {!stats && spinner()}
              </div>
            </div>

            <div className="col-12 col-sm-3">
              <div className="sm">APP ORDERS SALE</div>
              <div className="lg semi-bold mt-sm">
                {stats && <>{Toolkit.formatCurrency(stats.app_orders_sale, true, 0)}</>}
                {!stats && spinner()}
              </div>
            </div>

            <div className="col-12 col-sm-3">
              <div className="sm">REFERRALS BY STORE</div>
              <div className="lg semi-bold mt-sm">
                {stats && <>{stats.store_referrals}</>}
                {!stats && spinner()}
              </div>
            </div>
          </div>
        </div>

        <div className="card p-lg mt-md">
          <div className="grid gutter-md center">
            <div className="col-12 col-sm-3">
              <div className="sm">ONLINE PAYMENTS</div>
              <div className="lg semi-bold mt-sm">
                {stats && <>{Toolkit.formatCurrency(stats.online_payments, true, 0)}</>}
                {!stats && spinner()}
              </div>
            </div>

            <div className="col-12 col-sm-3">
              <div className="sm">LOYALTY PAYMENTS</div>
              <div className="lg semi-bold mt-sm">
                {stats && <>{Toolkit.formatCurrency(stats.loyalty_payments, true, 0)}</>}
                {!stats && spinner()}
              </div>
            </div>
          </div>
        </div>

      </div>
    </Page>
  );
};

export default IndexPage;
