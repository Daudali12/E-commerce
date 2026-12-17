import type { Design, PrintStyle } from '../types';
export function suggestStyle(design: Design): { style: PrintStyle; reason: string } {
  if (design.uploadedImageUrl) return { style: 'Anime / Comic Poster', reason: 'Poster framing works well with artwork.' };
  if (design.customText) return { style: 'Minimalist Typography', reason: 'Simple typography puts your text first.' };
  return { style: 'Classic Clean', reason: 'A versatile choice for any tee.' };
}
