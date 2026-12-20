import logo from '../../assets/logo.png'

type LogoProps = {
  /** Sets the width, e.g. "w-32". The height follows from the 2:1 shape. */
  className?: string
}

/**
 * The restaurant logo, cropped to 2:1.
 * logo.png is 1200x720 with empty space at the bottom; object-[center_10%] keeps
 * the whole artwork in view and trims mostly that empty bottom part.
 */
export default function Logo({ className = '' }: LogoProps) {
  return (
    <div className={`aspect-[2/1] overflow-hidden ${className}`}>
      <img src={logo} alt="לוגו המסעדה" className="size-full object-cover object-[center_10%]" />
    </div>
  )
}
