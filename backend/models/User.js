const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      default: null
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true
    },

    role: {
      type: String,
      enum: ['user', 'student', 'faculty', 'admin'],
      default: 'student'
    },

    accountStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected','Blocked'],
      default: 'Approved'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('User', userSchema);