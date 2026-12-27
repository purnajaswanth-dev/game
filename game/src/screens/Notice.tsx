import { SacredEmblem } from './Menu.tsx'

interface NoticeProps {
  title: string
  line: string
}

export function Notice({ title, line }: NoticeProps) {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center gap-6 bg-[#080c17] bg-cover bg-center px-6 text-center text-[#f4ebd9] before:absolute before:inset-0 before:bg-radial before:from-[#0e1526]/70 before:to-[#080c17]/95 before:content-['']"
      style={{ backgroundImage: `url('${import.meta.env.BASE_URL}bg/loading.jpg')` }}
    >
      <SacredEmblem className="relative h-9 w-9 text-[#d4a84f]" />
      <h1 className="relative m-0 font-display text-4xl font-semibold tracking-wider drop-shadow-[0_0_32px_rgba(212,168,79,0.4)] sm:text-5xl">
        Sacred Realms
      </h1>
      <div role="alert" className="relative max-w-sm">
        <p className="font-sans text-xs font-bold tracking-[0.3em] text-[#e8c26d] uppercase">{title}</p>
        <p className="mt-3 font-serif text-xl text-[#c99c68] italic">{line}</p>
      </div>
      <nav className="relative flex gap-6 font-sans text-xs font-bold tracking-[0.2em] uppercase">
        <a href="/docs" className="text-[#c99c68] transition-colors hover:text-[#e8c26d]">
          The guide
        </a>
        <a href="/" className="text-[#c99c68] transition-colors hover:text-[#e8c26d]">
          Home
        </a>
      </nav>
    </div>
  )
}
