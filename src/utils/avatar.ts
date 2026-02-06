export const getAvatarUrl = (seed: string) => {
  return `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=e5e7eb,f3f4f6,ffffff`;
};
