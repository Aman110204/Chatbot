'use strict';

const { prisma } = require('../utils/prisma.client');

async function list(req, res, next) {
  try {
    const { purpose, maxPrice, minPrice, brand, minRam } = req.query;
    const where = {};
    if (purpose)  where.purposes = { contains: purpose };
    if (maxPrice) where.price = { ...where.price, lte: parseInt(maxPrice) };
    if (minPrice) where.price = { ...where.price, gte: parseInt(minPrice) };
    if (brand)    where.brand = { equals: brand, mode: 'insensitive' };
    if (minRam)   where.ram = { gte: parseInt(minRam) };

    const laptops = await prisma.laptop.findMany({ where, orderBy: { price: 'asc' } });
    res.json({ laptops, total: laptops.length });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const laptop = await prisma.laptop.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!laptop) return res.status(404).json({ error: 'Laptop not found' });
    res.json(laptop);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getById };
