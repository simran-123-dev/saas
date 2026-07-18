const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['admin', 'member', 'viewer'],
      default: 'member'
    },
    permissions: [{
      type: String,
      enum: ['manage', 'view', 'edit', 'delete']
    }],
    joinedAt: {
      type: Date,
      default: Date.now
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  inviteTokens: [{
    email: String,
    token: String,
    role: String,
    expires: Date
  }],
  settings: {
    allowMemberInvites: {
      type: Boolean,
      default: false
    },
    defaultRole: {
      type: String,
      enum: ['member', 'viewer'],
      default: 'member'
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Team', teamSchema);