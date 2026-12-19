import logo from '../../assets/logo.png'

export default function LogoPanel() {
  return (
    <section className="hidden flex-1 flex-col items-center justify-center gap-7 bg-surface px-8 py-14 md:flex short:gap-4 short:py-6">
      <div className="aspect-[2/1] w-full max-w-[560px] overflow-hidden short:max-w-[420px]">
        <img src={logo} alt="לוגו המסעדה" className="size-full object-cover object-[center_10%]" />
      </div>

      <div className="h-[3px] w-16 rounded-full bg-brand-green" />

      <div className="flex flex-col items-center gap-1">
        <p dir="ltr" className="font-heading text-[30px] font-bold leading-tight tracking-wide text-brand-green">
          Mise
        </p>
        <p className="font-heading text-[17px] font-medium text-muted">ניהול מסעדה</p>
      </div>
    </section>
  )
}
