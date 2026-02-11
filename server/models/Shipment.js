const mongoose = require('mongoose');

const trackingEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const partySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const shipmentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sender: {
      type: partySchema,
      required: true,
    },
    receiver: {
      type: partySchema,
      required: true,
    },
    trackingNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    weight: {
      type: Number,
      required: true,
      min: 0.1,
    },
    shippingType: {
      type: String,
      enum: ['Air', 'Sea', 'Land'],
      required: true,
    },
    status: {
      type: String,
      enum: [
        'Shipment Created',
        'Picked Up',
        'In Transit',
        'Arrived at Sorting Facility',
        'Customs Clearance',
        'Out for Delivery',
        'Delivered',
        'On Hold',
      ],
      default: 'Shipment Created',
    },
    currentLocation: {
      type: String,
      required: true,
      trim: true,
    },
    estimatedDelivery: {
      type: Date,
      required: true,
    },
    trackingHistory: {
      type: [trackingEntrySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Shipment', shipmentSchema);
