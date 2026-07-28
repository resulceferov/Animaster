const express = require('express');
const router = express.Router();
const { getHome, getAnimeDetail, getWatchEpisode } = require('../controllers/animeController');
const { checkUser } = require('../middleware/auth');

router.use(checkUser);

router.get('/', getHome);
router.get('/anime/:id', getAnimeDetail);
router.get('/anime/:id/watch/:epId', getWatchEpisode);

module.exports = router;
