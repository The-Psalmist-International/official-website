'use client';

import Image, { type ImageProps } from 'next/image';
import { photoSlotKey, type PhotoSlot } from '@/lib/cms/types';
import { useSiteContent } from './ContentProvider';

export default function CmsImage({ slot, ...props }: Omit<ImageProps, 'slot'> & { slot?: PhotoSlot }) {
  const { media } = useSiteContent();
  // A photo uploaded for this exact spot wins over a replacement for the shared file.
  const replacement = (slot && media[photoSlotKey(slot)]) || media[typeof props.src === 'string' ? props.src : ''];
  const candidate = replacement?.url || props.src;
  const src = typeof candidate === 'string' && !/^(https?:\/\/|\/(?!\/))/.test(candidate) ? '/assets/church-bg-2.jpg' : candidate;
  const remote = typeof src === 'string' && /^https?:/.test(src);
  const sanityImage = typeof src === 'string' && src.startsWith('https://cdn.sanity.io/images/');
  return <Image {...props} src={src} alt={replacement?.alt || props.alt} style={replacement?.position ? { ...props.style, objectPosition: replacement.position } : props.style} unoptimized={props.unoptimized || (remote && !sanityImage)} />;
}
