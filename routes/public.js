const express = require('express');
const router = express.Router();
const db = require('../models/db');

router.get('/', async (req, res, next) => {
  try {
    const [config, viajes, paquetes, vuelos, boletos] = await Promise.all([
      db.getConfig(),
      db.getAll('viajes'),
      db.getAll('paquetes'),
      db.getAll('vuelos'),
      db.getAll('boletos')
    ]);

    res.render('index', { config, viajes, paquetes, vuelos, boletos });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
