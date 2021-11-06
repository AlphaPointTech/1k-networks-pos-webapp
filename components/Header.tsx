import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux/store";
import Dropdown from "./Dropdown";
import { SyncStatus } from "../types/Sync";
import moment from "moment";
import { useEffect } from "react";
import AppAction from "../redux/actions/AppAction";
import styled from "styled-components";

const Sync = styled.div`
    .dd::before {
        right: 0;
    }
`;

const mapRootState = (rootState: RootState) => {
    const syncs = rootState.appState.syncs;
    const syncInProgress = Object.keys(syncs).find(key => syncs[key].status == SyncStatus.IN_PROGRESS);
    return {
        isSyncing: !!syncInProgress,
        syncs: rootState.appState.syncs,
        message: rootState.appState.message,
        storeName: rootState.appState.store.name
    };
}

const getSyncStatusIcon = (status: SyncStatus) => {
    if (status == SyncStatus.IN_PROGRESS) {
        return <i className="fas fa-sync fa-spin mr-sm"></i>;
    }

    if (status == SyncStatus.COMPLETED) {
        return <i className="fas fa-check"></i>;
    }

    if (status == SyncStatus.FAILED) {
        return <i className="fas fa-exclamation-triangle"></i>;
    }
    return null;
}

const getSyncs = (syncs) => {
    return (
        <>
            {Object.keys(syncs).map(key => {
                const sync = syncs[key];
                const time = moment.unix(sync.timestamp).local().format("DD MMM, YY hh:mm:ss A");
                return (
                    <div key={key} className="default">
                        <div className="p-md pv-sm">
                            <div className="grid gutter-lg">
                                <div>
                                    <h3>{sync.name}</h3>
                                    <div className="muted xs">{time}</div>
                                </div>
                                <div>{getSyncStatusIcon(sync.status)}</div>
                            </div>
                        </div>
                        <hr className="hr light" />
                    </div>
                );
            })}
        </>
    );
}

const Header = ({ logout }) => {
    const { storeName, message, syncs, isSyncing } = useSelector(mapRootState);
    const dispatch = useDispatch();
    const sync = () => {
        dispatch(AppAction.sync());
    }

    useEffect(() => {
        if (message) {
            const timeoutId = setTimeout(() => dispatch(AppAction.displayMessage(null, false)), message.milliseconds);
            return () => clearTimeout(timeoutId);
        }
    }, [message]);

    return (
        <header className="header">
            <div className="grid gutter-between c-center white sm semi-bold p-sm ph-md">
                <div>
                    <div className="grid gutter-sm c-center">
                        <div>
                            <img src="/images/logo.png" height="30px" />
                        </div>
                        <div>{storeName}</div>
                    </div>
                </div>
                <div>
                    {/* Improve App Message displaying style */}
                    {message && <p>{message.text}</p>}
                </div>
                <div>
                    <div className="grid gutter-lg">
                        <Sync>
                            <Dropdown body={getSyncs(syncs)} style={{ right: 0 }}>
                                {isSyncing && getSyncStatusIcon(SyncStatus.IN_PROGRESS)}
                                {!isSyncing && <i className="fas fa-sync mr-sm" onClick={sync}></i>}
                                <span className="mr-sm">SYNC</span>
                                <i className="fas fa-chevron-down"></i>
                            </Dropdown>
                        </Sync>
                        <div className="pointer" onClick={logout}>LOGOUT</div>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;
