const User = require('../models/User');
const Anime = require('../models/Anime');
const Episode = require('../models/Episode');
const Settings = require('../models/Settings');
const axios = require('axios');

// @desc    Admin Dashboard
exports.getDashboard = async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const animeCount = await Anime.countDocuments();
    const episodeCount = await Episode.countDocuments();
    
    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      stats: { userCount, animeCount, episodeCount }
    });
  } catch (error) {
    console.error(error);
    res.redirect('/');
  }
};

// @desc    Render Add Anime Page
exports.getAddAnime = (req, res) => {
  res.render('admin/add-anime', { title: 'Yeni Anime Ekle' });
};

// @desc    Fetch from Jikan API and Save
// @route   POST /admin/anime/jikan
exports.fetchAndSaveAnime = async (req, res) => {
  try {
    const { animeName } = req.body;
    
    // Search Jikan API
    const response = await axios.get(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(animeName)}&limit=1`);
    
    if (!response.data.data || response.data.data.length === 0) {
      return res.status(404).json({ success: false, message: 'Anime bulunamadı.' });
    }
    
    const animeData = response.data.data[0];
    
    // Extract required fields
    const newAnime = {
      title: animeData.title,
      originalTitle: animeData.title_japanese || animeData.title_english,
      synopsis: animeData.synopsis,
      coverImage: animeData.images.jpg.large_image_url,
      bannerImage: animeData.images.jpg.large_image_url, // Jikan doesn't always provide banners easily, fallback to cover
      genres: animeData.genres.map(g => g.name),
      studio: animeData.studios.length > 0 ? animeData.studios[0].name : 'Bilinmiyor',
      releaseYear: animeData.year,
      status: animeData.status === 'Currently Airing' ? 'Devam Ediyor' : (animeData.status === 'Finished Airing' ? 'Bitti' : 'Yakında'),
      malRating: animeData.score,
      totalEpisodes: animeData.episodes || 0,
      malId: animeData.mal_id
    };

    // Check if exists
    let anime = await Anime.findOne({ malId: newAnime.malId });
    if (anime) {
      return res.status(400).json({ success: false, message: 'Bu anime zaten sistemde mevcut.' });
    }

    // Save to DB
    anime = await Anime.create(newAnime);
    
    res.status(200).json({ success: true, data: anime, message: 'Anime başarıyla eklendi!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'API Hatası' });
  }
};

// @desc    List Animes for Admin
exports.getListAnime = async (req, res) => {
  try {
    const animes = await Anime.find().sort({ createdAt: -1 });
    res.render('admin/list-anime', { title: 'Animeleri Yönet', animes });
  } catch (error) {
    res.redirect('/admin/dashboard');
  }
};

// @desc    Render Add Episode Page
exports.getAddEpisode = async (req, res) => {
  try {
    const anime = await Anime.findById(req.params.id);
    if (!anime) return res.redirect('/admin/animes');
    
    const episodes = await Episode.find({ animeId: anime._id }).sort({ episodeNumber: 1 });
    
    res.render('admin/add-episode', { title: 'Bölüm Ekle', anime, episodes });
  } catch (error) {
    res.redirect('/admin/animes');
  }
};

// @desc    Add Episode to Anime
exports.postAddEpisode = async (req, res) => {
  try {
    const { seasonNumber, episodeNumber, title, server1Url, server1Type, server2Url, server2Type } = req.body;
    
    const videoSources = [];
    if (server1Url) videoSources.push({ serverName: 'Server 1', url: server1Url, type: server1Type });
    if (server2Url) videoSources.push({ serverName: 'Server 2', url: server2Url, type: server2Type });

    await Episode.create({
      animeId: req.params.id,
      seasonNumber: seasonNumber || 1,
      episodeNumber,
      title,
      videoSources
    });

    res.redirect(`/admin/anime/${req.params.id}/episodes`);
  } catch (error) {
    console.error(error);
    res.redirect(`/admin/anime/${req.params.id}/episodes`);
  }
};

// @desc    Get Settings Page
exports.getSettings = async (req, res) => {
  try {
    const settings = await Settings.findOne();
    res.render('admin/settings', { title: 'Site Ayarları', settings });
  } catch (error) {
    res.redirect('/admin/dashboard');
  }
};

// @desc    Update Settings
exports.updateSettings = async (req, res) => {
  try {
    const { siteName, seoTitle, seoDescription } = req.body;
    let settings = await Settings.findOne();
    
    settings.siteName = siteName;
    settings.seoTitle = seoTitle;
    settings.seoDescription = seoDescription;

    if (req.file) {
      // Cloudinary multer storage sets the file path in req.file.path
      settings.logoUrl = req.file.path;
    }

    await settings.save();
    res.redirect('/admin/settings');
  } catch (error) {
    console.error(error);
    res.redirect('/admin/settings');
  }
};
