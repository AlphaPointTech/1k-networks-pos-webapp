import { useDispatch } from "react-redux";
import AppActions from "../redux/actions/AppAction";

const Modal = ({ children }) => {
    const dispatch = useDispatch();

    const close = () => {
        dispatch(AppActions.switchModal(null));
    }

    return (
        <>
            <div className="modal-backdrop" onClick={close}></div>
            <div className="modal p-lg">
                <div className="close" onClick={close}>
                    <i className="fas fa-times"></i>
                </div>
                <div className="body">{children}</div>
            </div>
        </>
    );
}

export default Modal;
