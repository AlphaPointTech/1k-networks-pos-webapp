import useTimer from "./useTimer";
import CustomerAction from "../redux/actions/CustomerAction";
import OrderAction from "../redux/actions/OrderAction";
import ProductAction from "../redux/actions/ProductAction";
import { useThunkyDispatch } from "../redux/store";
import AppAction from "../redux/actions/AppAction";
import RuleAction from "../redux/actions/RuleAction";

const useScheduler = () => {
    const dispatch = useThunkyDispatch();
    useTimer(async () => await dispatch(OrderAction.syncToServer()), 1 * 60 * 1000);
    useTimer(async () => await dispatch(OrderAction.syncFromServer()), 15 * 60 * 1000);
    useTimer(async () => await dispatch(CustomerAction.syncFromServer()), 15 * 60 * 1000);
    useTimer(async () => await dispatch(ProductAction.syncFromServer()), 10 * 60 * 1000);
    useTimer(async () => await dispatch(AppAction.syncStoreFromServer()), 60 * 1000);
    useTimer(async () => await dispatch(RuleAction.syncFromServer()), 30 * 60 * 1000);
}

export default useScheduler;
