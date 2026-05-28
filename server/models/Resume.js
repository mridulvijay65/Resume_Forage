const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema({
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  savedAt: { type: Date, default: Date.now },
});

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    default: 'Untitled Resume',
    trim: true,
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  template: {
    type: String,
    default: 'executive',
  },
  color: {
    type: String,
    default: '#1e3a5f',
  },
  // Last 5 snapshots for version history
  versions: {
    type: [versionSchema],
    default: [],
  },
  // Share link
  shareId: {
    type: String,
    unique: true,
    sparse: true,
  },
  shareEnabled: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
