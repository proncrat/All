/**
 * Naming in the `follows` table:
 *   following_user_id = the profile being followed
 *   followed_user_id  = the profile doing the following
 */

/** Body for POST /api/v1/follow and /follow/un. The follower is the signed-in user. */
export interface FollowBody {
  following_user_id: number
}

/**
 * A row from GET /api/v1/follow/follower/:id: the follows row joined with
 * the followed profile's profiledata (so `id` is the profile's id).
 */
export interface FollowRow {
  id: number
  following_user_id: number
  followed_user_id: number
  created_at?: string
  name: string
  pfp: string | null
  username?: string | null
}

/** A profile the signed-in user follows, as shown in lists. */
export interface FollowedPerson {
  id: number
  name: string
  username: string | null
  pfp: string | null
}
