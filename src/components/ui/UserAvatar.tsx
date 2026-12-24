type AvatarSize = 36 | 40 | 44

type UserAvatarProps = {
  /** The person's name; the circle shows its first letter. */
  name: string
  size?: AvatarSize
  /** Grey instead of green, e.g. for an inactive worker. */
  muted?: boolean
}

const sizeClasses: Record<AvatarSize, string> = {
  36: 'size-9 text-[15px]',
  40: 'size-10 text-base',
  44: 'size-11 text-base',
}

/** Circle with the first letter of the name. Decorative: the name is always shown or read elsewhere. */
export default function UserAvatar({ name, size = 36, muted = false }: UserAvatarProps) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-heading ${sizeClasses[size]} ${
        muted ? 'bg-border text-ink' : 'bg-brand-green text-on-brand'
      }`}
    >
      {name.trim().charAt(0)}
    </span>
  )
}
