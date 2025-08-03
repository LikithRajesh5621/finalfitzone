const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');

router.post('/signup', registerUser);
router.post('/login', loginUser);

module.exports = router;
const auth = require('../middleware/auth');

router.get('/protected-route', auth, (req, res) => {
  res.json({ msg: 'Authorized access' });
});