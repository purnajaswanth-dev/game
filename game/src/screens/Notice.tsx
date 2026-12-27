import { RangEmblem } from './Menu.tsx'

interface NoticeProps {
  title: string
  line: string
}

export function Notice({ title, line }: NoticeProps) {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center gap-6 bg-[#160b29] bg-cover bg-center px-6 text-center text-[#faf6ee] before:absolute before:inset-0 before:bg-radial before:from-[#21103d]/80 before:to-[#160b29]/95 before:content-['']"
      style={{ backgroundImage: `url('${import.meta.env.BASE_URL}bg/loading.jpg')` }}
    >
      <RangEmblem className="relative h-10 w-10" />
      <h1 className="relative m-0 font-display text-5xl font-bold tracking-[0.2em]">RANG</h1>
      <div role="alert" className="relative max-w-sm">
        <p className="font-sans text-xs font-bold tracking-[0.3em] text-[#f5b82e] uppercase">{title}</p>
        <p className="mt-3 font-serif text-xl text-[#d6b384] italic">{line}</p>
      </div>
      <nav className="relative flex gap-6 font-sans text-xs font-bold tracking-[0.2em] uppercase">
        <a href="/docs" className="text-[#14b8a6] transition-colors hover:text-[#f5b82e]">
          The guide
        </a>
        <a href="/" className="text-[#14b8a6] transition-colors hover:text-[#f5b82e]">
          Home
        </a>
      </nav>
    </div>
  )
}
