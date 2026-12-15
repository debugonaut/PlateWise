/**
 * MongoDB schema for PlateWise user accounts (email + hashed password).
 */
let mongoose = null;
try {
  mongoose = require('mongoose');
} catch (e) {
  mongoose = null;
}

let UserModel = null;

if (mongoose) {
  const UserSchema = new mongoose.Schema(
    {
      name: {
        type: String,
        trim: true,
        default: '',
        maxlength: [60, 'Name cannot exceed 60 characters'],
      },
      email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
      },
      passwordHash: {
        type: String,
        required: [true, 'Password is required'],
      },
    },
    {
      timestamps: true,
      toJSON: {
        virtuals: true,
        versionKey: false,
        transform: (doc, ret) => {
          ret.id = String(ret._id);
          delete ret._id;
          delete ret.passwordHash;
          return ret;
        },
      },
    }
  );

  UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
}

module.exports = UserModel;
