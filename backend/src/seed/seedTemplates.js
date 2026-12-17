import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Template from '../models/Template.js';
const templates = [
  ['CBum Classic Physique','cbum-classic','Bodybuilding','Black','CLASSIC PHYSIQUE','Bold Streetwear',true],
  ['CBum Training Day','cbum-training','Bodybuilding','White','TRAIN WITH PURPOSE','Classic Clean',false],
  ['Ronnie Coleman Strength','ronnie-strength','Bodybuilding','Forest Green','EVERY REP COUNTS','Bold Streetwear',true],
  ['Ronnie Coleman Lift','ronnie-lift','Bodybuilding','Red','LIGHTWEIGHT','Classic Clean',false],
  ['Anime Rise','anime-rise','Anime','Black','RISE AGAIN','Anime / Comic Poster',true],
  ['Anime Warrior','anime-warrior','Anime','White','NEVER GIVE UP','Anime / Comic Poster',false],
  ['Vintage 20 Athletic','vintage-20-athletic','Vintage 20','Forest Green','20 ATHLETIC','Vintage / Distressed',true],
  ['Vintage 20 Varsity','vintage-20-varsity','Vintage 20','Red','VARSITY 20','Vintage / Distressed',false],
  ['Keep Moving','keep-moving','Motivational','Black','KEEP MOVING','Minimalist Typography',false],
  ['Own Your Day','own-your-day','Motivational','White','OWN YOUR DAY','Classic Clean',false]
];
try {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required');
  await connectDB();
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  if (!await User.findOne({ email })) { await User.create({ name: 'Admin', email, password: process.env.ADMIN_PASSWORD, role: 'admin' }); console.log('Admin created'); } else console.log('Admin already exists');
  for (const [name, slug, category, defaultColor, defaultText, printStyle, isFeatured] of templates) {
    await Template.updateOne({ slug }, { $setOnInsert: { name, slug, category, defaultColor, defaultText, printStyle, mockupUrl: '', isFeatured } }, { upsert: true, runValidators: true });
  }
  console.log('Templates seeded');
} catch (error) { console.error('Seed failed:', error.message); process.exitCode = 1; } finally { await mongoose.disconnect(); }
