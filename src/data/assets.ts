export function publicAsset(path: string) {
  return `${import.meta.env.BASE_URL}${path}`;
}

export function imageAsset(file: string) {
  return publicAsset(`images/${file}`);
}
