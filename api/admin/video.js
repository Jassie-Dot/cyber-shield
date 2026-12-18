const { handleAdminVideo } = require('../../lib/admin-service');

module.exports = async (req, res) => {
  await handleAdminVideo(req, res);
};
