import { useMemo } from 'react'
import { cn } from '@/lib/utils'

interface AvatarProps {
  src?: string | null
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeClasses = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-24 w-24 text-2xl',
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const sizeClass = sizeClasses[size]

  // Gerar timestamp único a cada vez que src mudar
  // Remove qualquer cache buster antigo e adiciona um novo
  const srcWithCacheBuster = useMemo(() => {
    if (!src) return null

    // Remove timestamp antigo se existir
    const cleanSrc = src.split('?')[0]
    const timestamp = Date.now()

    return `${cleanSrc}?t=${timestamp}`
  }, [src])

  if (srcWithCacheBuster) {
    return (
      <img
        src={srcWithCacheBuster}
        alt={name}
        className={cn(
          'rounded-full object-cover ring-2 ring-background',
          sizeClass,
          className
        )}
        onError={(e) => {
          // Fallback se a imagem falhar ao carregar
          e.currentTarget.style.display = 'none'
          e.currentTarget.nextElementSibling?.classList.remove('hidden')
        }}
      />
    )
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold ring-2 ring-background',
        sizeClass,
        className
      )}
    >
      {getInitials(name)}
    </div>
  )
}
