const Anime = require('../models/Anime');
const Episode = require('../models/Episode');
const Comment = require('../models/Comment');
const Rating = require('../models/Rating');

// @desc    Home page
exports.getHome = async (req, res) => {
  try {
    const latestAnimes = await Anime.find().sort({ createdAt: -1 }).limit(10);
    const popularAnimes = await Anime.find().sort({ malRating: -1 }).limit(10);
    
    res.render('home', {
      title: 'Ana Sayfa',
      latestAnimes,
      popularAnimes
    });
  } catch (error) {
    res.render('error', { message: 'Bir hata oluştu.', error });
  }
};

// @desc    Anime Detail Page
exports.getAnimeDetail = async (req, res) => {
  try {
    const anime = await Anime.findById(req.params.id);
    if (!anime) return res.status(404).render('error', { message: 'Anime bulunamadı.', error: {} });

    const episodes = await Episode.find({ animeId: anime._id }).sort({ seasonNumber: 1, episodeNumber: 1 });
    
    // Group episodes by season
    const seasons = {};
    episodes.forEach(ep => {
      if(!seasons[ep.seasonNumber]) seasons[ep.seasonNumber] = [];
      seasons[ep.seasonNumber].push(ep);
    });

    // Get average user rating
    const ratings = await Rating.find({ animeId: anime._id });
    const userRatingAvg = ratings.length > 0 ? (ratings.reduce((a, b) => a + b.score, 0) / ratings.length).toFixed(1) : 'Yorum Yok';

    let userRating = null;
    let inWatchlist = false;
    if (req.user) {
      const uRating = await Rating.findOne({ userId: req.user._id, animeId: anime._id });
      if(uRating) userRating = uRating.score;
      
      inWatchlist = req.user.watchlist.includes(anime._id);
    }

    res.render('anime-detail', {
      title: anime.title,
      anime,
      seasons,
      userRatingAvg,
      userRating,
      inWatchlist
    });
  } catch (error) {
    res.render('error', { message: 'Bir hata oluştu.', error });
  }
};

// @desc    Watch Episode Page
exports.getWatchEpisode = async (req, res) => {
  try {
    const episode = await Episode.findById(req.params.epId).populate('animeId');
    if (!episode) return res.status(404).render('error', { message: 'Bölüm bulunamadı.', error: {} });

    // Increment view count
    episode.viewCount += 1;
    await episode.save();

    // Get all episodes for navigation
    const allEpisodes = await Episode.find({ animeId: episode.animeId._id }).sort({ seasonNumber: 1, episodeNumber: 1 });
    
    // Determine next and prev episode
    const currentIndex = allEpisodes.findIndex(e => e._id.toString() === episode._id.toString());
    const prevEpisode = currentIndex > 0 ? allEpisodes[currentIndex - 1] : null;
    const nextEpisode = currentIndex < allEpisodes.length - 1 ? allEpisodes[currentIndex + 1] : null;

    // Get Comments
    const comments = await Comment.find({ episodeId: episode._id }).populate('userId', 'username avatarUrl').sort({ createdAt: -1 });

    // Get watch history for this user
    let timeStopped = 0;
    if (req.user) {
      const historyIndex = req.user.watchHistory.findIndex(h => h.episodeId.toString() === episode._id.toString());
      if (historyIndex !== -1) {
        timeStopped = req.user.watchHistory[historyIndex].timeStopped;
      }
    }

    res.render('episode', {
      title: `${episode.animeId.title} - ${episode.seasonNumber}. Sezon ${episode.episodeNumber}. Bölüm`,
      episode,
      anime: episode.animeId,
      allEpisodes,
      prevEpisode,
      nextEpisode,
      comments,
      timeStopped
    });
  } catch (error) {
    res.render('error', { message: 'Bir hata oluştu.', error });
  }
};
