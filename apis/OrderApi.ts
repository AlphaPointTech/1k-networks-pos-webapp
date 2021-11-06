import Api from "./Api";

export default class OrderApi extends Api {

    fetch = async (params: {}) => {
        const url = this.getUrl("orders");
        return await this.getClient().get(url, {params});
    }

    createOrUpdate = async (params: {}) => {
        const url = this.getUrl("orders");
        return await this.getClient().post(url, params);
    }

}
