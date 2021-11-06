const dotEnvResult = require('dotenv').config();
const withOffline = require('next-offline');
const stage = process.env.APP_ENV === 'staging';
const prod = process.env.APP_ENV === 'production';
const appHash = process.env.APP_HASH;

if (dotEnvResult.error) {
    throw dotEnvResult.error
}

const parsedVariables = dotEnvResult.parsed || {};
const dotEnvVariables = {};
for (const key of Object.keys(parsedVariables)) {
    dotEnvVariables[key] = process.env[key];
}

if (stage) {
    dotEnvVariables.API_ENDPOINT = dotEnvVariables.API_ENDPOINT_STAGING;
}

if (prod) {
    dotEnvVariables.API_ENDPOINT = dotEnvVariables.API_ENDPOINT_PRODUCTION;
}

dotEnvVariables.APP_HASH = appHash;

const nextConfig = {
    env: dotEnvVariables,
    useFileSystemPublicRoutes: true,
};

const pwaConfig = {
    generateSw: false,
    generateInDevMode: false,
    workboxOpts: {
        swSrc: "./serviceWorker.js",
        swDest: "service-worker.js",
        //TODO: Replace hardcoded timestamps with proper revisions generated from file contents
        additionalManifestEntries: [
            { url: "/", revision: new Date().getTime() + "-index" },
            { url: "/login", revision: new Date().getTime() + "-login" },
            { url: "/reports", revision: new Date().getTime() + "-reports" },
            { url: "/print-test", revision: new Date().getTime() + "-print-test" },
        ]
    }
};

module.exports = withOffline({ ...nextConfig, ...pwaConfig });
