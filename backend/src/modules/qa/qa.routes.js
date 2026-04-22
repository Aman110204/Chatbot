'use strict';

const express = require('express');
const router  = express.Router();
const qaController = require('./qa.controller');

// Public read (chatbot uses this)
router.get('/',     qaController.list);
router.get('/:id',  qaController.getById);

// Admin writes — add auth middleware here when ready
router.post('/',    qaController.create);
router.put('/:id',  qaController.update);
router.delete('/:id', qaController.remove);

module.exports = router;
