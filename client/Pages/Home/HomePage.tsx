import { Link, useSearchParams } from 'react-router'
import SecondaryHeader, {
  CONTENT_TABS,
  type ContentTab,
} from '../Util/SecondaryHeader'
import { PhotoGrid } from '../Profile/pages/photos/Photos'

// Full-width grid; columns are added/removed as the viewport resizes
const FEED_GRID_CLASS =
  'grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-1 w-full'

function Home() {
  // Active tab lives in the URL (?tab=Photos) so refresh/back keep it
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const tab: ContentTab = CONTENT_TABS.includes(tabParam as ContentTab)
    ? (tabParam as ContentTab)
    : 'Everything'

  function changeTab(next: ContentTab) {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        params.delete('photo') // don't carry an open lightbox across tabs
        if (next === 'Everything') params.delete('tab')
        else params.set('tab', next)
        return params
      },
      { preventScrollReset: true },
    )
  }

  return (
    <div>
      <SecondaryHeader active={tab} onChange={changeTab} />

      {tab === 'Photos' ? (
        <PhotoGrid
          queryKey={['photos', 'feed']}
          endpoint="/api/v1/photo/feed"
          pageSize={30}
          gridClassName={FEED_GRID_CLASS}
        />
      ) : (
        <div className="p-10">
          <h1>Wheres the home page at?</h1>
          <Link to={`/search`}>Seach tab?</Link>
        </div>
      )}
    </div>
  )
}

export default Home
