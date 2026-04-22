'use strict';

const express = require('express');
const router  = express.Router();
const laptopController = require('../controllers/laptop.controller');

router.get('/',    laptopController.list);
router.get('/:id', laptopController.getById);

module.exports = router;
