import Headerbutton from './Headerbutton'

export const CONTENT_TABS = [
  'Everything',
  'Profiles',
  'Videos',
  'Posts',
  'Songs',
  'Photos',
  'Playlists',
] as const

export type ContentTab = (typeof CONTENT_TABS)[number]

/** Horizontally scrolling tab bar shown under the main header (search, home). */
export default function SecondaryHeader({
  active,
  onChange,
  tabs = CONTENT_TABS,
}: {
  active: string
  onChange: (tab: ContentTab) => void
  tabs?: readonly ContentTab[]
}) {
  return (
    <div
      className="w-full border-b border-zinc-800 flex gap-2 px-4 py-2
    overflow-x-auto overflow-y-hidden whitespace-nowrap
    [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
    snap-x snap-proximity overscroll-x-contain"
    >
      {tabs.map((text) => (
        <div key={text} className="shrink-0 snap-start">
          <Headerbutton
            click={() => onChange(text)}
            activething={active}
            text={text}
          />
        </div>
      ))}
    </div>
  )
}
