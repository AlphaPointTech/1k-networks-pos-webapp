import Modal from "../../layouts/Modal";
import { ModalProps } from "../ModalManager";

interface Props extends ModalProps {
    action: any,
    message: string
}


const ConfirmModal = ({ complete, action, message }: Props) => {

    const discard = () => {
        complete();
    }

    const success = () => {
        action();
        complete();
    }

    return (
        <Modal>
            <h1 className="title">Confirm Action</h1>
            <div className="mt-md sm">{message}</div>
            <div className="mt-lg grid gutter-between">
                <div className="col-4">
                    <button className="btn btn-red w-full" onClick={success}>Yes </button>
                </div>
                <div className="col-4 right">
                    <button className="btn btn-green w-full" onClick={discard}>No</button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmModal;
