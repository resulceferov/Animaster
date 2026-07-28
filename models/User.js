const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatarUrl: { type: String, default: '/img/default-avatar.png' },
  watchlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Anime' }],
  watchHistory: [{
    animeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Anime' },
    episodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Episode' },
    timeStopped: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
