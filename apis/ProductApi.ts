import Api from "./Api";

export default class ProductApi extends Api {

    fetch = async (params: {}) => {
        const url = this.getUrl("products");
        return await this.getClient().get(url, { params });
    }

}