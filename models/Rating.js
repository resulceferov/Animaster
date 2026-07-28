const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  animeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Anime', required: true },
  score: { type: Number, required: true, min: 1, max: 10 }
}, { timestamps: true });

// Ensure a user can only rate an anime once
ratingSchema.index({ userId: 1, animeId: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);
