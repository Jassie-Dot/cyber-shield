const { handlePublicVideoStream } = require('../lib/admin-service');

module.exports = async (req, res) => {
  await handlePublicVideoStream(req, res);
};
