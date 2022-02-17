var express = require('express');
const { createSpecLand } = require('../controller/landController');
const { getUser, createUser } = require('../controller/userController');
var router = express.Router();

router.get('/users/:userId', getUser);
router.post('/users', createUser);
router.post('/specland/create', createSpecLand);

module.exports = router;
