import React, { useState } from 'react';
import { FALLBACK_AVATAR_IMAGE, FALLBACK_COURSE_IMAGE } from '../../assets/images';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackType?: 'course' | 'avatar';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  fallbackType = 'course',
  alt = '',
  ...rest
}) => {
  const [errored, setErrored] = useState(false);
  const fallback = fallbackType === 'avatar' ? FALLBACK_AVATAR_IMAGE : FALLBACK_COURSE_IMAGE;

  return (
    <img
      src={errored || !src ? fallback : src}
      alt={alt}
      onError={() => setErrored(true)}
      {...rest}
    />
  );
};
