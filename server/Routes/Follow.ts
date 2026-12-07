import express from 'express'
import {
  getFollowedById,
  getFollowingById,
  getIdMatch,
  isFollowing,
  newFollowById,
  profileExists,
  unFollowById,
} from '../database'
import { authMiddleware } from '../middleware/enpointauth'
const router = express.Router()

//The follow system is weird, followed user id is the loged in user,
//following is the person your following. Is this right?
//For the love of god change these naming conventions bro

router.get('/following/:id', async (req, res, next) => {
  try {
    const Id = Number(req.params.id)

    const data = await getFollowedById(Id)
    if (data == null) {
      return res.status(204).send('Nothing there')
    }
    res.json(data)
  } catch (err) {
    next(err)
  }
})

router.get('/follower/:id', async (req, res, next) => {
  try {
    const Id = Number(req.params.id)

    const data = await getFollowingById(Id)
    if (data == null) {
      return res.status(204).send('Nothing there')
    }
    res.json(data)
  } catch (err) {
    next(err)
  }
})

// POST /api/v1/follow     { following_user_id }  follow that profile
// POST /api/v1/follow/un  { following_user_id }  unfollow that profile
// Signed-in only. The follower is always the session's profile; any
// followed_user_id in the body is ignored.

/** Signed-in profile id + validated target id, or sends an error and returns null. */
async function followPair(req: express.Request, res: express.Response) {
  const authId = res.locals.session?.session?.userId
  const me = authId ? await getIdMatch(authId) : null
  if (!me) {
    res.status(400).json({ message: 'No profile' })
    return null
  }
  const target = Number(req.body?.following_user_id)
  if (!Number.isInteger(target) || !(await profileExists(target))) {
    res.status(404).json({ message: 'Profile not found' })
    return null
  }
  const myId = Number(me.id)
  if (myId === target) {
    res.status(400).json({ message: "You can't follow yourself" })
    return null
  }
  return { following_user_id: target, followed_user_id: myId }
}

router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const pair = await followPair(req, res)
    if (!pair) return
    // Already following: nothing to do (no duplicate rows)
    if (!(await isFollowing(pair.followed_user_id, pair.following_user_id))) {
      await newFollowById({ ...pair, created_at: new Date() })
    }
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

router.post('/un', authMiddleware, async (req, res, next) => {
  try {
    const pair = await followPair(req, res)
    if (!pair) return
    await unFollowById(pair)
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

export default router
