const mongoose = require('mongoose');

const REQUEST_CATEGORIES = [
  'Academic Help',
  'Technical Help',
  'Career Guidance',
  'Digital Assistance',
  'Personal Development',
  'Other',
];

const REQUEST_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const REQUEST_STATUSES = ['Pending', 'Accepted', 'In Progress', 'Completed', 'Cancelled'];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const helpRequestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Request title is required'],
      trim: true,
      minlength: [4, 'Title must be at least 4 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: REQUEST_CATEGORIES,
        message: 'Invalid request category',
      },
    },
    priority: {
      type: String,
      enum: REQUEST_PRIORITIES,
      default: 'Medium',
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      required: [true, 'Location or assistance mode is required'],
      trim: true,
      default: 'Online',
    },
    preferredDate: {
      type: Date,
      default: null,
    },
    additionalInstructions: {
      type: String,
      trim: true,
      maxlength: [1000, 'Additional instructions cannot exceed 1000 characters'],
      default: '',
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'Pending',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

helpRequestSchema.index({ status: 1, category: 1, createdAt: -1 });
helpRequestSchema.index({ student: 1, createdAt: -1 });
helpRequestSchema.index({ volunteer: 1, status: 1 });

module.exports = mongoose.model('HelpRequest', helpRequestSchema);
module.exports.REQUEST_CATEGORIES = REQUEST_CATEGORIES;
module.exports.REQUEST_PRIORITIES = REQUEST_PRIORITIES;
module.exports.REQUEST_STATUSES = REQUEST_STATUSES;
