import Api from "./Api";

export default class DashboardApi extends Api {

    stats = async (params: {}) => {
        const url = this.getUrl("dashboard/stats");
        return await this.getClient().get(url, { params });
    }

}
