import mongoose from 'mongoose';
import Template from '../models/Template.js';
export async function listTemplates(req, res, next) {
  try {
    const filter = {};
    if (req.query.category) { if (!['Bodybuilding','Anime','Vintage 20','Motivational'].includes(req.query.category)) return res.status(400).json({ message: 'Invalid category' }); filter.category = req.query.category; }
    if (req.query.featured !== undefined) { if (!['true','false'].includes(req.query.featured)) return res.status(400).json({ message: 'featured must be true or false' }); filter.isFeatured = req.query.featured === 'true'; }
    res.json(await Template.find(filter).sort({ createdAt: -1 }));
  } catch (error) { next(error); }
}
export async function getTemplate(req, res, next) {
  try { const id = req.params.id; const template = await Template.findOne(mongoose.isValidObjectId(id) ? { _id: id } : { slug: id }); if (!template) return res.status(404).json({ message: 'Template not found' }); res.json(template); } catch (error) { next(error); }
}
