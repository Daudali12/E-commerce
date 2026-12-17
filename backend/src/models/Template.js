import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true }, slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  category: { type: String, enum: ['Bodybuilding', 'Anime', 'Vintage 20', 'Motivational'], required: true },
  defaultColor: { type: String, enum: ['Black', 'White', 'Forest Green', 'Red'], required: true },
  defaultText: { type: String, default: '' }, printStyle: { type: String, required: true }, mockupUrl: { type: String, default: '' },
  price: { type: Number, default: 2499, min: 0 }, isFeatured: { type: Boolean, default: false }
}, { timestamps: true });
export default mongoose.model('Template', schema);
