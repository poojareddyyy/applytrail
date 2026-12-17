const mongoose = require('mongoose');
const { STATUSES, JOB_TYPES } = require('../constants');

const historySchema = new mongoose.Schema(
  { status: { type: String, enum: STATUSES, required: true }, at: { type: Date, default: Date.now } },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    status: { type: String, enum: STATUSES, default: 'wishlist' },
    jobType: { type: String, enum: JOB_TYPES, default: 'internship' },
    location: { type: String, trim: true, maxlength: 100, default: '' },
    source: { type: String, trim: true, maxlength: 100, default: '' },
    link: { type: String, trim: true, maxlength: 500, default: '' },
    stipend: { type: String, trim: true, maxlength: 60, default: '' },
    notes: { type: String, trim: true, maxlength: 2000, default: '' },
    deadline: { type: Date, default: null },
    appliedOn: { type: Date, default: null },
    statusHistory: { type: [historySchema], default: [] },
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('Application', applicationSchema);
