// const { createServer } = require('http')
// const { parse } = require('url')
const { join } = require("path");
const next = require("next");
const express = require("express");

const app = next({ dev: process.env.NODE_ENV !== "production" });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = express();

  server.get("/service-worker.js", (req, res) => {
    res.sendFile(join(__dirname, ".next", "service-worker.js"));
  });

  server.get("*", (req, res) => {
    return handle(req, res);
  });

  // createServer((req, res) => {
  //     const parsedUrl = parse(req.url, true);
  //     const { pathname } = parsedUrl;
  //     if (pathname === '/service-worker.js') {
  //         console.log("asked for service worker");
  //         const filePath = join(__dirname, '.next', 'sw.js');
  //         console.log({
  //             filePath,
  //             exists: fs.existsSync(filePath),
  //             files: fs.readdirSync(join(__dirname, ".next")),
  //         })
  //         return app.serveStatic(req, res, filePath);
  //     } else {
  //         handle(req, res, parsedUrl)
  //     }
  // }).listen(3000, () => {
  //     console.log(`> Ready on http://localhost:${3000}`)
  // })

  server.listen(3000, (err) => {
    if (err) throw err;
    console.log(`Ready on http://localhost:3000`);
  });
});
