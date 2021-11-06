import Axios, { AxiosInstance } from "axios";

interface Props {
  token?: string;
  storeId?: number;
}

export default abstract class Api {
  private client: AxiosInstance;

  constructor({ token, storeId }: Props) {
    const headers = {
      Authorization: `Bearer ${token}`,
      StoreId: storeId,
      Hash: process.env.APP_HASH,
      Version: process.env.NEXT_PUBLIC_APP_VERSION,
    };
    this.client = Axios.create({ headers });
  }

  protected getClient() {
    return this.client;
  }

  protected getUrl(path: string) {
    return process.env.API_ENDPOINT + path;
  }
}
