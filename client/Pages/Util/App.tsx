import { useEffect, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { CookiesProvider } from 'react-cookie'
import { THEHEADER } from '../Main/MainHeader'
import { Outlet } from 'react-router'
import { SideBar } from '../Main/Sidebar'
import { CallingStuffs } from './Calls'
import { NthParentContext } from './call/Context'
import { PlayerProvider, usePlayer } from '../Main/PlayerContext' // <-- added usePlayer
import { ColorFilterProvider } from './colors/ColorFilterContext'
import { HeaderLayoutProvider, useHeaderLayout } from './HeaderLayoutContext'

function Layout() {
  // State for sidebar
  const [width, setWidth] = useState(60)
  const { playRequest } = usePlayer()
  const { layout } = useHeaderLayout()
  const sidebarLayout = layout === 'sidebar'

  const handlewidth = () => {
    setWidth(width === 60 ? 300 : 60)
  }

  // open the sidebar whenever a song is started
  useEffect(() => {
    if (playRequest > 0) setWidth(300)
  }, [playRequest])

  const [data, setData] = useState('')

  const handleChildAction = (childData) => {
    setData(childData)
  }

  return (
    <NthParentContext.Provider value={{ handleChildAction }}>
      <div className="w-full h-screen">
        {/* In sidebar layout the header only remains on phones (the sidebar is a bottom bar there) */}
        <THEHEADER sidebar={handlewidth} desktopHidden={sidebarLayout} />
        <SideBar
          width={width}
          onToggle={handlewidth}
          onExpand={() => setWidth(300)}
        />
        <CallingStuffs callrequest={data} callcleanup={setData}>
          <div
            style={{ '--sidebar-width': `${width}px` } as React.CSSProperties}
            className={`
            transition-all pt-12 h-full
            ml-0 pb-[calc(3.5rem+env(safe-area-inset-bottom))]
            md:ml-[var(--sidebar-width)] md:pb-0
            ${sidebarLayout ? 'md:pt-0' : ''}
          `}
          >
            <Outlet />
          </div>
        </CallingStuffs>
      </div>
    </NthParentContext.Provider>
  )
}

function App() {
  const queryClient = new QueryClient()

  return (
    <PlayerProvider>
      <QueryClientProvider client={queryClient}>
        <CookiesProvider>
          <ColorFilterProvider>
            <HeaderLayoutProvider>
              <Layout />
            </HeaderLayoutProvider>
          </ColorFilterProvider>
        </CookiesProvider>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    </PlayerProvider>
  )
}

export default App
