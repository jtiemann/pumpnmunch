import React from 'react';

interface AvatarPortraitProps {
  src?: string;
  name: string;
  role?: 'coach' | 'mentor';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  ringColor?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-10 h-10 text-xs',
  md: 'w-14 h-14 text-base',
  lg: 'w-20 h-20 text-xl',
  xl: 'w-24 h-24 text-2xl',
};

export const AvatarPortrait: React.FC<AvatarPortraitProps> = ({
  src,
  name,
  role = 'coach',
  size = 'md',
  ringColor = 'ring-amber-400/50',
  className = '',
}) => {
  const cleanName = name.replace(/^Coach\s+/i, '');
  const initials = cleanName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (src) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full ring-2 ${ringColor} bg-stone-900 shadow-lg ${SIZE_MAP[size]} ${className}`}
      >
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover object-top"
          loading="eager"
        />
      </div>
    );
  }

  // Editorial warm-brass monogram medallion for cast members awaiting portrait photo
  const bgGradient =
    role === 'coach'
      ? 'from-orange-500/80 via-amber-700/90 to-stone-900'
      : 'from-emerald-600/80 via-stone-700/90 to-stone-900';

  return (
    <div
      className={`relative shrink-0 flex items-center justify-center rounded-full ring-2 ${ringColor} bg-gradient-to-br ${bgGradient} shadow-lg select-none ${SIZE_MAP[size]} ${className}`}
      title={`${name} — PumpNMunch ${role === 'coach' ? 'Team Coach' : 'Peer Mentor'}`}
    >
      <div className="absolute inset-0.5 rounded-full border border-amber-200/25 pointer-events-none" />
      <span className="font-display font-semibold tracking-wide text-amber-50 drop-shadow">
        {initials}
      </span>
    </div>
  );
};
