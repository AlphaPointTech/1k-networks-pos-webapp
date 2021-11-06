import { useState } from "react";
import useCart from "../../hooks/useCart";
import Toolkit from "../../utils/Toolkit";
import styled from "styled-components";

const TYPE_VALUE = "value";
const TYPE_PERCENTAGE = "percentage";

const Root = styled.div`
    .discount {
        display: flex;
    }

    .discount .btn {
        flex-basis: 40px;
        border-color: var(--color-grey);
        border-right: 0;
        flex-shrink: 0;
    }

    .discount .btn.active {
        font-weight: bold;
        background-color: var(--color-grey);
    }

    .discount .input {
        padding: var(--dimen-xs) var(--dimen-md);
        border-radius: 0;
        box-shadow: none;
    }
`;

const Discount = ({ remove }) => {
    const { cart, updateDiscount } = useCart();
    const [type, setType] = useState(cart.discount_format);

    const discount = type == TYPE_VALUE ? cart.discount_value : cart.discount_percentage;
    return (
        <Root>
            <hr className="hr light mt-xs" />
            <div className="grid gutter-sm mt-sm c-center">
                <div className="col-3">Discount</div>
                <div className="col-6 discount">
                    <button className={`${type == TYPE_PERCENTAGE ? "active" : ""} btn btn-xs`}
                        onClick={() => setType(TYPE_PERCENTAGE)}>%</button>
                    <button className={`${type == TYPE_VALUE ? "active" : ""} btn btn-xs`}
                        onClick={() => setType(TYPE_VALUE)}>&#8377;</button>
                    <input className="input input-xs" type="number" min="0"
                        onFocus={(e) => e.target.select()} value={Toolkit.round(discount, 2)}
                        onChange={(e) => updateDiscount(parseFloat(e.target.value), type)} />
                </div>
                <div className="col-2 right">{Toolkit.formatCurrency(cart.discount_value)}</div>
                <div className="col-1 center pointer" onClick={() => remove()}>
                    <i className="far fa-trash-alt"></i>
                </div>
            </div>
        </Root>
    );

}

export default Discount;
