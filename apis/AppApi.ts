import Api from "./Api";
import qs from 'qs';

export default class AppApi extends Api {

    sendOtp = async (params: { mobile: string }) => {
        const url = this.getUrl("send-otp");
        return await this.getClient().post(url, qs.stringify(params));
    };

    login = async (params: { mobile: string, otp: string }) => {
        const url = this.getUrl("login");
        return await this.getClient().post(url, qs.stringify(params));
    };

    fetchStore = async () => {
        const url = this.getUrl("store");
        return await this.getClient().get(url);
    };
}
