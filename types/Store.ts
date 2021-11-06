import Settings from "./Settings";

export default interface Store {
    id: number,
    name: string,
    settings: Settings
}