import type { Product } from '../types';
import { MediaPreview } from './MediaPreview';

export function ProductImage({ product, className, alt = '' }: { product: Pick<Product, 'image' | 'media'>; className?: string; alt?: string }) {
  const photo = product.media?.find(item => item.kind === 'image');
  return <MediaPreview item={photo ? { ...photo, label: alt } : { src: product.image, kind: 'image', label: alt }} className={className} />;
}
