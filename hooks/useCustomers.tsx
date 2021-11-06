import { useState } from "react";
import Customer from "../types/Customer";
import DB from "../utils/database/DB";

type returnType = [Customer[], string, (keyword: string) => Promise<any>];
const useCustomers = (value: string = ""): returnType => {
    const [query, setQuery] = useState(value);
    const [customers, setCustomers] = useState<Customer[]>([]);

    const changeQuery = async (keyword: string) => {
        setQuery(keyword);
        // TODO: Improve Search Algorithm
        const regex = new RegExp(`.*${keyword.toLowerCase()}.*`, 'g')
        const results = await DB.customers.filter((item) => {
            const name = item.first_name ? item.first_name.toLowerCase() : "";
            if (name.match(regex) || item.mobile.match(regex)) {
                return true;
            }
            return false;
        }).limit(15).toArray();
        setCustomers(results);
    }

    return [customers, query, changeQuery];
}

export default useCustomers;
