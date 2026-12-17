const styles = ['Classic Clean','Vintage / Distressed','Minimalist Typography','Bold Streetwear','Anime / Comic Poster','Neon / Glow'];
export function previewSuggestion(req, res) {
  const { hasText, hasImage, shirtColor, vibe = '' } = req.body || {};
  if (typeof hasText !== 'boolean' || typeof hasImage !== 'boolean' || !['Black','White','Forest Green','Red'].includes(shirtColor) || typeof vibe !== 'string' || vibe.length > 100) return res.status(400).json({ message: 'Provide boolean hasText and hasImage, a valid shirtColor, and an optional vibe string' });
  const dark = shirtColor !== 'White'; const v = vibe.toLowerCase();
  const scores = styles.map((style, i) => {
    let score = 1; let reason = 'A versatile choice for your custom tee.';
    if (i === 0) { score += 2; reason = 'A crisp, versatile print for any shirt.'; }
    if (i === 1 && /vintage|retro|distress/.test(v)) { score += 6; reason = 'A faded look matches your vintage vibe.'; }
    if (i === 2 && hasText && !hasImage) { score += 5; reason = 'Simple typography puts your text first.'; }
    if (i === 3 && (hasImage || /bold|street/.test(v))) { score += 4; reason = 'Strong contrast gives your design a streetwear feel.'; }
    if (i === 4 && (hasImage || /anime|comic/.test(v))) { score += hasImage ? 4 : 3; if (/anime|comic/.test(v)) score += 4; reason = 'Poster framing works well for graphic artwork.'; }
    if (i === 5 && dark) { score += 3; reason = 'Bright glow stands out on a darker shirt.'; }
    if (i === 5 && /neon|glow/.test(v)) score += 5;
    return { style, reason, score, index: i };
  });
  scores.sort((a,b) => b.score - a.score || a.index - b.index);
  res.json({ suggestions: scores.map(({ style, reason }) => ({ style, reason })) });
}
