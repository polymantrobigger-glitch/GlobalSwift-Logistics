const { validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  return next();
};

const notFound = (req, res) => {
  res.status(404).json({ message: 'Route not found.' });
};

const errorHandler = (error, req, res, next) => {
  // eslint-disable-next-line no-unused-vars
  console.error(error);
  res.status(error.status || 500).json({
    message: error.message || 'Server error',
  });
};

module.exports = {
  handleValidation,
  notFound,
  errorHandler,
};
