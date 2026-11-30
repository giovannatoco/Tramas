import type { Fair } from '../types';
import { FavoriteButton } from './FavoriteButton';
import { useFavorites } from './FavoritesContext';

export function FairFavorite({ fair }: { fair: Fair }) {
  const { has, toggle } = useFavorites();
  const key = `fair-${fair.id}`;
  return <FavoriteButton active={has(key)} onToggle={() => toggle(key)} label={`Favoritar ${fair.name}`} />;
}
