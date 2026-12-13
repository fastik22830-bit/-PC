/* Vercel serverless entry point.
   vercel.json rewrites every request here, passing the original path in
   ?__path=... because recent Vercel builds expose the rewrite destination
   as req.url. The same handler powers the local long-running server. */
const handler = require('../server');

module.exports = handler;
module.exports.default = handler;
