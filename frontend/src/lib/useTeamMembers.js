import { useEffect, useState } from 'react'
import api from './api'

// Empty is a successful response, never a network error or an HTML proxy page.
// The admin screen must not offer to recreate the roster when a read fails.
export default function useTeamMembers({ admin = false } = {}) {
  const [members, setMembers] = useState([])
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    api.get(admin ? '/team/all' : '/team', { signal, timeout: 45000 })
      .then(({ data }) => {
        if (signal.aborted) return
        if (data?.success === false || !Array.isArray(data?.members)) throw new Error('Invalid team response')
        const valid = data.members.filter(m => typeof m?._id === 'string' && m._id && typeof m.name === 'string' && m.name.trim())
        if (valid.length !== data.members.length && (admin || !valid.length)) throw new Error('Invalid team member')
        setMembers(admin ? valid : valid.filter(m => m.visible !== false))
        setStatus('ready')
      })
      .catch(() => { if (!signal.aborted) setStatus('error') })
    return () => controller.abort()
  }, [admin, attempt])

  const retry = () => {
    setStatus('loading')
    setAttempt(n => n + 1)
  }
  return { members, setMembers, loading: status === 'loading', failed: status === 'error', retry }
}
