import type { SyntheticEvent } from 'react'

export const FALLBACK_IMAGE = '/product-placeholder.svg'

export function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget

  if (image.src.endsWith(FALLBACK_IMAGE)) {
    return
  }

  image.src = FALLBACK_IMAGE
}
