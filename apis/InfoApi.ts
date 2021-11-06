import Api from "./Api";

export default class InfoApi extends Api {
  getAll = async (params: {}) => {
    const url = this.getUrl("info-tab");
    return await this.getClient().get(url, { params });
  };
}
