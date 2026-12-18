const { checkUrlSafeBrowsing } = require('../lib/safe-browsing');
const { createPostHandler } = require('../lib/vercel-handler');

module.exports = createPostHandler(checkUrlSafeBrowsing);
