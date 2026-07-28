const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  siteName: { type: String, default: 'Animaster' },
  logoUrl: { type: String, default: '/img/animaster-logo.png' }, // Can be replaced with Cloudinary URL
  faviconUrl: { type: String, default: '/img/favicon.ico' },
  seoTitle: { type: String, default: 'Animaster - Yüksek Kaliteli Anime İzle' },
  seoDescription: { type: String, default: 'En güncel ve popüler animeleri yüksek kalitede ve Türkçe altyazılı olarak Animaster ayrıcalığıyla izleyin.' }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
