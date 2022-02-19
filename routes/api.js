var express = require('express');
const { getLands, createSpecLand, getPrice } = require('../controller/landController');
const { getUser, createUser } = require('../controller/userController');
const { getNFT, createNFT, getFilteredNFT } = require('../controller/nftController');
var router = express.Router();

router.get('/users/:userId', getUser);
router.post('/users', createUser);

router.post('/specland/get', getLands);
router.post('/specland/create', createSpecLand);
router.post('/specland/create', getPrice);

router.get('/nfts/:tokenId', getNFT);
router.get('/nfts', getNFT);
router.post('/nfts/filter',getFilteredNFT);
router.post('/nfts/create', createNFT);


module.exports = router;
