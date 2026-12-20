type UserAvatarProps = {
  /** The person's name; the circle shows its first letter. */
  name: string
}

/** 36px green circle with the first letter of the name. Decorative: the name is always shown or read elsewhere. */
export default function UserAvatar({ name }: UserAvatarProps) {
  return (
    <span
      aria-hidden
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-green font-heading text-[15px] text-on-brand"
    >
      {name.trim().charAt(0)}
    </span>
  )
}
