const { handleAdminLogin } = require('../../lib/admin-service');

module.exports = async (req, res) => {
  await handleAdminLogin(req, res);
};
