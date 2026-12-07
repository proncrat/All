import { Navigate, Outlet, useLocation } from 'react-router'
import { useSession } from '@/lib/auth'
import { Spinner } from './SpinnerBox'

// layout route: renders children only for signed-in users,
// otherwise sends them to /signin and back here afterwards
export function RequireAuth() {
  const { data: session, isPending } = useSession()
  const location = useLocation()

  if (isPending) return <Spinner />

  if (!session) {
    const back = location.pathname + location.search
    return (
      <Navigate to={`/signin?redirect=${encodeURIComponent(back)}`} replace />
    )
  }

  return <Outlet />
}
