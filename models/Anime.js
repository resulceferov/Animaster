const mongoose = require('mongoose');

const animeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  originalTitle: { type: String },
  synopsis: { type: String },
  coverImage: { type: String },
  bannerImage: { type: String },
  genres: [{ type: String }],
  studio: { type: String },
  releaseYear: { type: Number },
  status: { type: String, enum: ['Devam Ediyor', 'Bitti', 'Yakında'], default: 'Bitti' },
  malRating: { type: Number },
  totalEpisodes: { type: Number, default: 0 },
  malId: { type: Number, unique: true, sparse: true } // For Jikan API linking
}, { timestamps: true });

module.exports = mongoose.model('Anime', animeSchema);
