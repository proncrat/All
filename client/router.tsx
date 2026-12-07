import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from 'react-router'

import Profilepage from './Pages/Profile/Profilepage'
import SearchPage from './Pages/search/SearchPage'
import HomePage from './Pages/Home/HomePage'
import App from './Pages/Util/App'
import Video from './Pages/Video/VideoPage'
import { SignInForm } from './Pages/Auth/SignInPage'
import { SignUpForm } from './Pages/Auth/SignUpPage'
import { Posts } from './Pages/Profile/pages/posts/Posts'
import { Videos } from './Pages/Profile/pages/videos/Videos'
import { SettingsPage } from './Pages/Settings/SettingsPage'
import { SettingsDebug } from './Pages/Settings/DebugSettings'
import { SettingsCustomize } from './Pages/Settings/CustomizeSettings'
import { About } from './Pages/Profile/pages/about/About'
import { PostPage } from './Pages/Post/PostPage'
import { Photos } from './Pages/Profile/pages/photos/Photos'
import { ProfileLost } from './Pages/Profile/Profile404'
import { Coms } from './Pages/coms/coms'
import { Messagebox } from './Pages/coms/components/messagingthing'
import { Theme } from './Pages/Settings/components/Theme'
import { AboutHome } from './Pages/About/AboutHome'
import { People } from './Pages/coms/components/People'
import { Shortz } from './Pages/short/shortz'
import { ShortPage } from './Pages/short/ShortPage'
import { Shorts } from './Pages/Profile/pages/shorts/Shorts'
import { SongList } from './Pages/Profile/pages/songs/Songs'
import Market from './Pages/market/market'
import { Playlist } from './Pages/Profile/pages/playlist/Playlists'
import { Home } from './Pages/Profile/Home'
import { PostFull } from './Pages/singlepages/Post'
import NotFound from './Pages/Util/Le404page'
import { LibraryPage } from './Pages/Library/Library'
import { FollowingPage } from './Pages/Following/FollowingPage'
import { StudioPage } from './Pages/Studio/StudioPage'
import { PlaylistPage } from './Pages/Playlist/PlaylistPage'
import { AlbumPage } from './Pages/Album/AlbumPage'
import { Albums } from './Pages/Profile/pages/albums/Albums'
import { Reposts } from './Pages/Profile/pages/reposts/Reposts'
import { RequireAuth } from './Pages/Util/RequireAuth'

const routes = createRoutesFromElements(
  <Route path="/" element={<App />}>
    <Route path="/settings" element={<SettingsPage />}>
      <Route index element={<SettingsDebug />} />
      <Route path="customize" element={<SettingsCustomize />} />
      <Route path="theme" element={<Theme />} />
    </Route>
    <Route path="/shortz" element={<Shortz />} />
    <Route path="/shortz/:id" element={<ShortPage />} />
    <Route path="/signin" element={<SignInForm />} />
    <Route path="/signup" element={<SignUpForm />} />
    <Route path="/profile/" element={<ProfileLost />} />
    <Route path="/profile/:id" element={<Profilepage />}>
      <Route index element={<Home />} />
      <Route path="videos">
        <Route index element={<Videos />} />
        <Route path="shorts" element={<Shorts />} />
      </Route>
      <Route path="Posts" element={<Posts />} />
      <Route path="Song" element={<SongList />} />
      <Route path="albums" element={<Albums />} />
      <Route path="playlist" element={<Playlist />} />
      <Route path="Picture" element={<Photos />} />
      <Route path="About" element={<About />} />
      <Route path="reposts">
        <Route index element={<Reposts />} />
        <Route path="videos" element={<Reposts key="video" type="video" />} />
        <Route path="posts" element={<Reposts key="post" type="post" />} />
        <Route path="songs" element={<Reposts key="song" type="song" />} />
        <Route path="photos" element={<Reposts key="photo" type="photo" />} />
      </Route>
    </Route>
    <Route path="/search/" element={<SearchPage />} />

    {/* signed-in only */}
    <Route element={<RequireAuth />}>
      <Route path="/post" element={<PostPage />} />
      <Route path="/library" element={<LibraryPage />} />
      <Route path="/coms" element={<Coms />}>
        <Route index element={<People />} />
        <Route path=":id" element={<Messagebox />} />
      </Route>
    </Route>

    <Route path="/video/:id" element={<Video />} />
    <Route path="/" element={<HomePage />} />

    <Route path="/privacy" element={<AboutHome />} />
    <Route path="/terms" element={<AboutHome />} />
    <Route path="/help" element={<AboutHome />} />
    <Route path="/about" element={<AboutHome />} />
    <Route path="/market" element={<Market />} />
    <Route path="/following" element={<FollowingPage />} />
    <Route path="/studio" element={<StudioPage />} />
    <Route path="/playlist/:id" element={<PlaylistPage />} />
    <Route path="/album/:id" element={<AlbumPage />} />

    <Route path="/posts/:id" element={<PostFull />} />

    <Route path="*" element={<NotFound />} />
  </Route>,
)

const router = createBrowserRouter(routes)

export default router
