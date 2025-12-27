const { readJson } = require('../utils/json'); 
const USER_PATH = './data/users.json';

function adminOnly(req, res, next) {
  const users = readJson(USER_PATH);
  const currentUser = users.find(u => u.id === req.user.id);

  if (!currentUser) {
    return res.status(401).json({ message: 'User not found' });
  }
  
  next();
}

module.exports = adminOnly;
