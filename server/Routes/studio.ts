import express from 'express'
import {
  deleteStudioItem,
  getIdMatch,
  getStudioContent,
  isStudioType,
  updateStudioItem,
} from '../database'
import { authMiddleware } from '../middleware/enpointauth'

// GET    /studio                 everything the signed-in user has posted
// PATCH  /studio/:type/:id       { title?, description? }
// DELETE /studio/:type/:id
// :type is video | short | post | photo | song | album

const router = express.Router()

router.use(authMiddleware)

/** The signed-in user's profile id (sends a 400 and returns null if none). */
async function me(res: express.Response): Promise<number | null> {
  const profile = await getIdMatch(res.locals.session.session.userId)
  if (!profile) {
    res.status(400).json({ message: 'No profile for this account' })
    return null
  }
  return Number(profile.id)
}

function target(req: express.Request) {
  const { type } = req.params
  const id = Number(req.params.id)
  if (!isStudioType(type) || !Number.isInteger(id) || id <= 0) return null
  return { type, id }
}

function optionalText(value: unknown, max: number) {
  if (value === undefined) return undefined
  if (typeof value !== 'string') return null
  return value.trim().slice(0, max)
}

router.get('/', async (req, res, next) => {
  try {
    const profileId = await me(res)
    if (profileId == null) return
    res.json({ profileId, items: await getStudioContent(profileId) })
  } catch (err) {
    next(err)
  }
})

router.patch('/:type/:id', async (req, res, next) => {
  try {
    const profileId = await me(res)
    if (profileId == null) return
    const t = target(req)
    if (!t) return res.status(400).json({ message: 'Bad content id' })

    const title = optionalText(req.body?.title, 200)
    const description = optionalText(req.body?.description, 10000)
    if (title === null || description === null)
      return res.status(400).json({ message: 'Fields must be text' })
    if (title === '')
      return res.status(400).json({ message: 'Title can’t be empty' })

    const ok = await updateStudioItem(t.type, t.id, profileId, {
      title,
      description,
    })
    if (!ok) return res.status(404).json({ message: 'Not found' })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

router.delete('/:type/:id', async (req, res, next) => {
  try {
    const profileId = await me(res)
    if (profileId == null) return
    const t = target(req)
    if (!t) return res.status(400).json({ message: 'Bad content id' })

    const ok = await deleteStudioItem(t.type, t.id, profileId)
    if (!ok) return res.status(404).json({ message: 'Not found' })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

export default router
