import React, { useEffect } from 'react';
import { AppProps } from 'next/app';
import { Provider } from 'react-redux';
import AppActions from '../redux/actions/AppAction';
import createStore from '../redux/store';
import '../css/app.css';
import 'react-dates/initialize';
import 'react-dates/lib/css/_datepicker.css';
import NiyoPage from '../utils/NiyoPage';
import * as gtag from '../lib/gtag';
import Router from 'next/router';

declare global {
    interface Window {
        gtag:any;
    }
}

const App = ({ Component, pageProps }: AppProps) => {

    useEffect(() => {
        const handleRouteChange = (url) => {
            if(window.gtag) {
                gtag.pageview(url);
            }
        }
        Router.events.on('routeChangeComplete', handleRouteChange)
        return() => {
            Router.events.off('routeChangeComplete', handleRouteChange)
        }
    }, [])

    const store = createStore(undefined);
    useEffect(() => { store.dispatch(AppActions.initialize()) }, []);
    return (
        <Provider store={store}>
            <NiyoPage Component={Component} {...pageProps} />
        </Provider>
    );
}

export default App;
