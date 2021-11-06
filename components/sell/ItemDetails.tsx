import React, { useState } from 'react';
import CartItem from '../../types/CartItem';
import { PriceType } from '../../types/Product';
import Toolkit from '../../utils/Toolkit';

interface Props {
    item: CartItem,
    update: (item: CartItem, price: number, quantity: number) => Promise<void>
}

const ItemDetails = ({ item, update }: Props) => {
    const [quantity, setQuantity] = useState(item.quantity);
    const [price, setPrice] = useState(item.price);
    const [error, setError] = useState(null);

    const onUpdate = () => {
        setError(null);
        if (!price || !quantity) {
            setError("Invalid Price or Quantity");
        } else if (price > item.product.mrp) {
            setError("Price cannot be more than MRP");
        } else {
            update(item, price, quantity);
        }
    }

    return (
        <>
            <div className="grid gutter-md c-end mt-md">
                <div className="col-4">
                    <label className="label xs bold">Quantity ({Toolkit.uomCode(item.product.uom)})</label>
                    <input name="quantity" className="input input-sm" type="number" value={quantity}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => setQuantity(parseFloat(e.target.value))} />
                </div>
                <div className="col-4">
                    <label className="label xs bold">Price (&#8377;)</label>
                    <input name="price" className="input input-sm" type="number"
                        readOnly={!item.product?.settings?.price_editable || item.type == PriceType.WHOLESALE}
                        value={price} min="0" onFocus={(e) => e.target.select()}
                        onChange={(e) => setPrice(parseFloat(e.target.value))} />
                </div>
                <div className="col-4">
                    <button type="button" className="btn btn-black"
                        onClick={() => onUpdate()}>UPDATE</button>
                </div>
            </div>
            {error && <p className="red mt-sm">{error}</p>}
        </>
    );
}

export default ItemDetails;