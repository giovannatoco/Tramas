import { publicAsset } from '../data/assets';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  withSlogan?: boolean;
}

const widths = { sm: 70, md: 112, lg: 202 };

export default function Logo({ size = 'md', withSlogan = true }: LogoProps) {
  const width = widths[size];

  return (
    <span className="inline-flex flex-col items-center">
      <img
        src={publicAsset('tramas-logo.png')}
        alt="Tramas"
        width={width}
        height={Math.round(width * 327 / 512)}
        className="h-auto max-w-full"
      />
      {withSlogan && (
        <span className="mt-3 text-sm font-bold text-verde-tramas">
          Feito à mão, feito no Brasil
        </span>
      )}
    </span>
  );
}
