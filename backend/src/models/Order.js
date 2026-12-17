import mongoose from 'mongoose';
const positionSchema = new mongoose.Schema({ x: { type: Number, default: 0 }, y: { type: Number, default: 0 }, scale: { type: Number, default: 1, min: 0.01, max: 100 }, rotation: { type: Number, default: 0 } }, { _id: false });
const itemSchema = new mongoose.Schema({
  shirtColor: { type: String, enum: ['Black','White','Forest Green','Red'], required: true }, size: { type: String, enum: ['S','M','L','XL','XXL'], required: true },
  side: { type: String, enum: ['front','back'], required: true }, customText: { type: String, default: '', maxlength: 500 }, font: { type: String, default: '', maxlength: 100 },
  textColor: { type: String, default: '', maxlength: 30 }, printStyle: { type: String, required: true, enum: ['Classic Clean','Vintage / Distressed','Minimalist Typography','Bold Streetwear','Anime / Comic Poster','Neon / Glow'] },
  uploadedImageUrl: { type: String, default: '', maxlength: 2048 }, previewSnapshotUrl: { type: String, default: '', maxlength: 2048 }, position: { type: positionSchema, default: () => ({}) },
  qty: { type: Number, required: true, min: 1, max: 100, validate: Number.isInteger }, unitPrice: { type: Number, required: true, min: 0 }
}, { _id: false });
const customerSchema = new mongoose.Schema({ fullName: { type: String, required: true, trim: true, maxlength: 120 }, phone: { type: String, required: true, trim: true, match: /^[+\d\s()\-]{7,25}$/ }, email: { type: String, required: true, trim: true, lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, maxlength: 254 }, address: { type: String, required: true, trim: true, maxlength: 500 }, city: { type: String, required: true, trim: true, maxlength: 120 } }, { _id: false });
const schema = new mongoose.Schema({ orderNumber: { type: String, required: true, unique: true }, items: { type: [itemSchema], required: true, validate: [v => v.length > 0 && v.length <= 50, 'Order must contain between 1 and 50 items'] }, customer: { type: customerSchema, required: true }, paymentMethod: { type: String, enum: ['COD','Card'], default: 'COD' }, status: { type: String, enum: ['Pending','Printing','Shipped','Delivered'], default: 'Pending' }, totalAmount: { type: Number, required: true, min: 0 } }, { timestamps: true });
export default mongoose.model('Order', schema);
