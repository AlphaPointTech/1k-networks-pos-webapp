import Api from "./Api";

export default class CustomerApi extends Api {

    getCustomers = async (params: {}) => {
        const url = this.getUrl("customers");
        return await this.getClient().get(url, { params });
    }

}