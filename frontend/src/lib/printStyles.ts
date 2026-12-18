import type { PrintStyle, ShirtColor } from '../types';
export const printStyles: PrintStyle[] = ['Classic Clean','Vintage / Distressed','Minimalist Typography','Bold Streetwear','Anime / Comic Poster','Neon / Glow'];
export const colors = { Black: '#202020', White: '#f3f2ed', 'Forest Green': '#14532d', Red: '#a8242e' } as const;
export const shirtSlugs: Record<ShirtColor, string> = { Black: 'black', White: 'white', 'Forest Green': 'green', Red: 'red' };
export const shirtPhoto = (side: 'front' | 'back', color: ShirtColor) => `/shirts/tee-${side}-${shirtSlugs[color] || 'black'}.png`;
