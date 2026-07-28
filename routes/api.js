const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Rating = require('../models/Rating');
const Comment = require('../models/Comment');
const Anime = require('../models/Anime');

// @route   POST /api/watchlist
// @desc    Add or remove anime from watchlist
router.post('/watchlist', protect, async (req, res) => {
  try {
    const { animeId } = req.body;
    const user = await User.findById(req.user._id);

    const index = user.watchlist.indexOf(animeId);
    let added = false;
    
    if (index === -1) {
      user.watchlist.push(animeId);
      added = true;
    } else {
      user.watchlist.splice(index, 1);
    }
    
    await user.save();
    res.json({ success: true, added });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/rate
// @desc    Rate an anime
router.post('/rate', protect, async (req, res) => {
  try {
    const { animeId, score } = req.body;
    
    let rating = await Rating.findOne({ userId: req.user._id, animeId });
    if (rating) {
      rating.score = score;
      await rating.save();
    } else {
      await Rating.create({ userId: req.user._id, animeId, score });
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/comment
// @desc    Add a comment to an episode
router.post('/comment', protect, async (req, res) => {
  try {
    const { episodeId, text, isSpoiler } = req.body;
    const comment = await Comment.create({
      userId: req.user._id,
      episodeId,
      text,
      isSpoiler: isSpoiler === 'true' || isSpoiler === true
    });
    
    // Populate user to return it to the frontend
    await comment.populate('userId', 'username avatarUrl');
    
    res.json({ success: true, comment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/history
// @desc    Save watch history (timestamp)
router.post('/history', protect, async (req, res) => {
  try {
    const { animeId, episodeId, timeStopped } = req.body;
    const user = await User.findById(req.user._id);
    
    const historyIndex = user.watchHistory.findIndex(h => h.episodeId.toString() === episodeId.toString());
    
    if (historyIndex !== -1) {
      user.watchHistory[historyIndex].timeStopped = timeStopped;
      user.watchHistory[historyIndex].lastUpdated = Date.now();
    } else {
      user.watchHistory.push({ animeId, episodeId, timeStopped });
    }
    
    await user.save();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/search
// @desc    Live search for animes
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json({ success: true, results: [] });
    
    const animes = await Anime.find({ title: { $regex: q, $options: 'i' } }).limit(5);
    res.json({ success: true, results: animes });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
