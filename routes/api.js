var express = require('express');
const { getLands, createSpecLand } = require('../controller/landController');
const { getUser, createUser } = require('../controller/userController');
const { getNFT, createNFT } = require('../controller/nftController');
var router = express.Router();

router.get('/users/:userId', getUser);
router.post('/users', createUser);

router.post('/specland/get', getLands);
router.post('/specland/create', createSpecLand);

router.get('/nfts/:tokenId', getNFT);
router.all('/nfts', getNFT);
router.post('/nfts/create', createNFT);

module.exports = router;
