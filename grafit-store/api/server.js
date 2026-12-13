/* Vercel serverless entry point.
   The same request handler is used by the local long-running server. */
const handler = require('../server');
module.exports = handler;
module.exports.default = handler;
