import Cart from "../../../types/Cart";

interface Props {
    cart: Cart,
    complete: () => void
}

const Completer = ({ cart, complete }: Props) => {
    return (
        <div>
            <div className="xl center semi-bold mt-xl">{cart.total < 0 ? "Refund Paid" : "Payment Received"}</div>
            <div className="p-xl">
                <button className="btn btn-green btn-lg w-full mt-lg" onClick={() => complete()}>
                    Complete Sale
                </button>
            </div>
        </div>
    );
}

export default Completer;