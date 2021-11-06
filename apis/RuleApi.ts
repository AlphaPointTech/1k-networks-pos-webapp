import Api from "./Api";

export default class RuleApi extends Api {

    fetch = async (params: {}) => {
        const url = this.getUrl("rules");
        return await this.getClient().get(url, { params });
    }

}