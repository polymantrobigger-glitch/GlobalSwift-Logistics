const express = require('express');
const { body } = require('express-validator');
const Shipment = require('../models/Shipment');
const { authenticate } = require('../middleware/auth');
const { handleValidation } = require('../middleware/errorHandler');

const router = express.Router();

const countryToContinent = {
  USA: 'North America',
  Canada: 'North America',
  Mexico: 'North America',
  Brazil: 'South America',
  UK: 'Europe',
  Germany: 'Europe',
  France: 'Europe',
  Nigeria: 'Africa',
  SouthAfrica: 'Africa',
  India: 'Asia',
  China: 'Asia',
  Japan: 'Asia',
  Australia: 'Oceania',
  UAE: 'Asia',
};

const generateTrackingNumber = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 10; i += 1) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `GS${code}`;
};

const calculateEstimatedDelivery = (senderCountry, receiverCountry, shippingType) => {
  const senderContinent = countryToContinent[senderCountry] || 'Other';
  const receiverContinent = countryToContinent[receiverCountry] || 'Other';

  let days = 10;

  if (senderContinent === receiverContinent) {
    days = shippingType === 'Air' ? 2 : shippingType === 'Land' ? 4 : 6;
  } else {
    days = shippingType === 'Air' ? 5 : shippingType === 'Sea' ? 18 : 9;
  }

  const estimated = new Date();
  estimated.setDate(estimated.getDate() + days);
  return estimated;
};

router.post(
  '/create',
  authenticate,
  [
    body('sender.name').trim().notEmpty(),
    body('sender.address').trim().notEmpty(),
    body('sender.country').trim().notEmpty(),
    body('receiver.name').trim().notEmpty(),
    body('receiver.address').trim().notEmpty(),
    body('receiver.country').trim().notEmpty(),
    body('weight').isFloat({ min: 0.1 }),
    body('shippingType').isIn(['Air', 'Sea', 'Land']),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const { sender, receiver, weight, shippingType } = req.body;

      let trackingNumber = generateTrackingNumber();
      while (await Shipment.exists({ trackingNumber })) {
        trackingNumber = generateTrackingNumber();
      }

      const estimatedDelivery = calculateEstimatedDelivery(
        sender.country,
        receiver.country,
        shippingType
      );

      const shipment = await Shipment.create({
        user: req.user.id,
        sender,
        receiver,
        weight,
        shippingType,
        trackingNumber,
        status: 'Shipment Created',
        currentLocation: sender.country,
        estimatedDelivery,
        trackingHistory: [
          {
            status: 'Shipment Created',
            location: sender.country,
            description: 'Shipment has been created and is pending pickup.',
          },
        ],
      });

      return res.status(201).json({
        message: 'Shipment created successfully.',
        shipment,
        emailSimulation: `Email simulated: Shipment ${trackingNumber} created successfully.`,
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.get('/my', authenticate, async (req, res, next) => {
  try {
    const shipments = await Shipment.find({ user: req.user.id }).sort({ createdAt: -1 });
    return res.json(shipments);
  } catch (error) {
    return next(error);
  }
});

router.get('/:trackingNumber', async (req, res, next) => {
  try {
    const shipment = await Shipment.findOne({ trackingNumber: req.params.trackingNumber.toUpperCase() });
    if (!shipment) {
      return res.status(404).json({ message: 'Shipment not found.' });
    }
    return res.json(shipment);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
