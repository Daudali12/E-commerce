import { open, unlink } from 'node:fs/promises';
export async function uploadImage(req, res, next) {
  if (!req.file) return res.status(400).json({ message: 'An image is required' });
  try {
    const handle = await open(req.file.path, 'r');
    const buffer = Buffer.alloc(12);
    try { await handle.read(buffer, 0, 12, 0); } finally { await handle.close(); }
    const png = buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
    const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const webp = buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
    const valid = (req.file.mimetype === 'image/png' && png) || (req.file.mimetype === 'image/jpeg' && jpeg) || (req.file.mimetype === 'image/webp' && webp);
    if (!valid) { await unlink(req.file.path); return res.status(400).json({ message: 'File contents do not match a supported image type' }); }
    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  } catch (error) { await unlink(req.file.path).catch(() => {}); next(error); }
}
