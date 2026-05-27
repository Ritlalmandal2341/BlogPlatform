const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Target ID is required'],
    },
    targetType: {
      type: String,
      enum: ['blog', 'comment'],
      required: [true, 'Target type is required'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound unique index: one like per user per target
likeSchema.index({ user: 1, targetId: 1, targetType: 1 }, { unique: true });

const Like = mongoose.model('Like', likeSchema);
module.exports = Like;
