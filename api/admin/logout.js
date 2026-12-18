const { handleAdminLogout } = require('../../lib/admin-service');

module.exports = async (req, res) => {
  await handleAdminLogout(req, res);
};
