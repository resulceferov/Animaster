const mongoose = require('mongoose');

const episodeSchema = new mongoose.Schema({
  animeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Anime', required: true },
  seasonNumber: { type: Number, default: 1 },
  episodeNumber: { type: Number, required: true },
  title: { type: String },
  videoSources: [{
    serverName: { type: String, required: true },
    url: { type: String, required: true },
    type: { type: String, enum: ['embed', 'mp4'], required: true }
  }],
  viewCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Episode', episodeSchema);
