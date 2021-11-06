import { RootState } from "../redux/store";
import { useSelector, useDispatch } from "react-redux";
import CustomerModal from "./modals/CustomerModal";
import AppActions from "../redux/actions/AppAction";
import ParkSaleModal from "./modals/ParkSaleModal";
import ReturnItemsModal from "./modals/ReturnItemsModal";
import ConfirmModal from "./modals/ConfirmModal";

export enum ModalName {
    CUSTOMER = 'customer',
    PARK_SALE = 'park_sale',
    RETURN_ITEMS = 'return_items',
    CONFIRM = 'confirm'
}

export interface ModalProps {
    complete: () => any
}

const mapRootState = (rootState: RootState) => {
    if (rootState.appState.modal) {
        return {
            name: rootState.appState.modal.name,
            data: rootState.appState.modal.data,
        };
    }
    return { name: null, data: null };
}

const ModalManager = () => {
    const dispatch = useDispatch();
    const { name, data } = useSelector(mapRootState);

    const complete = () => {
        dispatch(AppActions.switchModal(null));
    }

    let Modal = null;
    switch (name) {
        case ModalName.RETURN_ITEMS:
            Modal = ReturnItemsModal;
            break;

        case ModalName.CUSTOMER:
            Modal = CustomerModal;
            break;

        case ModalName.PARK_SALE:
            Modal = ParkSaleModal;
            break;

        case ModalName.CONFIRM:
            Modal = ConfirmModal;
            break;
    }
    if (Modal) {
        return <Modal {...data} complete={complete} />
    }

    return null;
}

export default ModalManager;
