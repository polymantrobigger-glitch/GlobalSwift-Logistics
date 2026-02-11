const express = require('express');
const { body } = require('express-validator');
const User = require('../models/User');
const Shipment = require('../models/Shipment');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { handleValidation } = require('../middleware/errorHandler');

const router = express.Router();

router.use(authenticate, authorizeAdmin);

router.get('/users', async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return next(error);
  }
});

router.get('/shipments', async (req, res, next) => {
  try {
    const shipments = await Shipment.find().populate('user', 'name email role').sort({ createdAt: -1 });
    return res.json(shipments);
  } catch (error) {
    return next(error);
  }
});

router.get('/stats', async (req, res, next) => {
  try {
    const [users, shipments, delivered, inTransit] = await Promise.all([
      User.countDocuments(),
      Shipment.countDocuments(),
      Shipment.countDocuments({ status: 'Delivered' }),
      Shipment.countDocuments({ status: { $in: ['In Transit', 'Out for Delivery'] } }),
    ]);
    return res.json({ users, shipments, delivered, inTransit });
  } catch (error) {
    return next(error);
  }
});

router.patch(
  '/update-status',
  [
    body('trackingNumber').trim().notEmpty(),
    body('status').isIn([
      'Shipment Created',
      'Picked Up',
      'In Transit',
      'Arrived at Sorting Facility',
      'Customs Clearance',
      'Out for Delivery',
      'Delivered',
      'On Hold',
    ]),
    body('location').trim().notEmpty(),
    body('description').trim().isLength({ min: 5 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { trackingNumber, status, location, description } = req.body;
      const shipment = await Shipment.findOne({ trackingNumber: trackingNumber.toUpperCase() });

      if (!shipment) {
        return res.status(404).json({ message: 'Shipment not found.' });
      }

      shipment.status = status;
      shipment.currentLocation = location;
      shipment.trackingHistory.push({
        status,
        location,
        description,
        timestamp: new Date(),
      });

      await shipment.save();
      return res.json({ message: 'Shipment updated successfully.', shipment });
    } catch (error) {
      return next(error);
    }
  }
);

router.patch('/users/:id/make-admin', async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role: 'admin' }, { new: true }).select(
      '-password'
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.json({ message: 'User promoted to admin.', user });
  } catch (error) {
    return next(error);
  }
});

router.delete('/shipments/:id', async (req, res, next) => {
  try {
    const shipment = await Shipment.findByIdAndDelete(req.params.id);
    if (!shipment) {
      return res.status(404).json({ message: 'Shipment not found.' });
    }
    return res.json({ message: 'Shipment deleted successfully.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
