type ArtworkSize = 'thumbnail' | 'large';

export const getArtworkUrl = (image: string | undefined, size: ArtworkSize): string | undefined => {
  if (!image) return undefined;

  const match = image.match(/^\/assets\/(?:original|upscaled)\/(ships|outfits)\/(.+)\.(?:png|gif|jpe?g)$/);
  if (!match) return image;

  const [, category, name] = match;
  if (size === 'thumbnail') {
    const extension = category === 'ships' ? 'gif' : 'jpg';
    return `/assets/original/${category}/${name}.${extension}`;
  }

  return `/assets/upscaled/${category}/${name}.png`;
};
