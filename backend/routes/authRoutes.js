const express = require('express');
const router = express.Router();

const {
  register,
  login,
  googleLogin,
  getMe,
  logout
} = require('../controllers/authController');


router.post('/register', register);

router.post('/login', login);

router.post('/google', googleLogin);

router.get('/me', getMe);

router.post('/logout', logout);


module.exports = router;