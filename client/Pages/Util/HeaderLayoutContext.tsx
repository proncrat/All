import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

/**
 * 'top'     -> classic header bar (default)
 * 'sidebar' -> no header on desktop; home/search/account live in the sidebar
 */
export type HeaderLayout = 'top' | 'sidebar'

const STORAGE_KEY = 'header-layout'

function load(): HeaderLayout {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw === null ? 'top' : JSON.parse(raw) === 'sidebar' ? 'sidebar' : 'top'
  } catch {
    return 'top'
  }
}

const HeaderLayoutContext = createContext<{
  layout: HeaderLayout
  setLayout: (l: HeaderLayout) => void
} | null>(null)

export function HeaderLayoutProvider({ children }: { children: ReactNode }) {
  const [layout, setLayoutState] = useState<HeaderLayout>(load)

  const setLayout = (l: HeaderLayout) => {
    setLayoutState(l)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(l))
  }

  // lets plain CSS (e.g. sticky offsets) react to the layout
  useEffect(() => {
    document.documentElement.dataset.headerLayout = layout
  }, [layout])

  return (
    <HeaderLayoutContext.Provider value={{ layout, setLayout }}>
      {children}
    </HeaderLayoutContext.Provider>
  )
}

export function useHeaderLayout() {
  const ctx = useContext(HeaderLayoutContext)
  if (!ctx)
    throw new Error('useHeaderLayout must be used inside <HeaderLayoutProvider>')
  return ctx
}
