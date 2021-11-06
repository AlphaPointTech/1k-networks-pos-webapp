import React, { useState, useEffect } from 'react';
import Page from "../layouts/Page";
import ReceiptPage from "../components/sell/ReceiptPage";
import DB from "../utils/database/DB";

const PrintTest = () => {
    const [order, setOrder] = useState(null);

    const getOrder = async() => {
        const result = await DB.orders.reverse().limit(1).first();
        // console.log(result);
        setOrder(result);
    }

    useEffect(() => {
        getOrder();
        window.onafterprint = () => {
            // alert("User Returned after print dialog");
        }
    }, []);


    return (
        <Page>
            {order && <ReceiptPage order={order} moveToCart={() => console.log("move to cart")}/>}
        </Page>
    );
}

export default PrintTest;
