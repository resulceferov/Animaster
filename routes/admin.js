const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const {
  getDashboard,
  getAddAnime,
  fetchAndSaveAnime,
  getListAnime,
  getAddEpisode,
  postAddEpisode,
  getSettings,
  updateSettings
} = require('../controllers/adminController');

// All routes here require admin access
router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboard);

router.get('/anime/add', getAddAnime);
router.post('/anime/jikan', fetchAndSaveAnime);

router.get('/animes', getListAnime);

router.get('/anime/:id/episodes', getAddEpisode);
router.post('/anime/:id/episodes', postAddEpisode);

router.get('/settings', getSettings);
router.post('/settings', upload.single('logo'), updateSettings);

module.exports = router;
