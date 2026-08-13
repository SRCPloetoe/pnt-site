import { useEffect, useState } from 'react'
import Card from '../ui/Card.jsx'
import Icon from '../ui/Icon.jsx'
import { DISCORD } from '../../constants'

/**
 * Live server stats from Discord's public widget endpoint.
 *
 * IMPORTANT: this endpoint returns 403 unless "Enable Server Widget" is turned
 * on in Discord under Server Settings → Widget. If PNT ever turns it off, or
 * the request fails for any other reason, this falls back to a static card
 * that still links to the invite — the section must never render empty.
 */
export default function DiscordWidget() {
  const [data, setData] = useState(null)
  const [totalMembers, setTotalMembers] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    fetch(DISCORD.widgetApi, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Discord widget returned ${response.status}`)
        return response.json()
      })
      .then(setData)
      .catch((error) => {
        if (error.name !== 'AbortError') setFailed(true)
      })

    /* Separate request purely for the total member count, which the widget
       endpoint doesn't carry. Failure here is non-fatal — the total is simply
       omitted and the online count still renders. */
    fetch(DISCORD.inviteApi, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((invite) => {
        if (invite?.approximate_member_count) setTotalMembers(invite.approximate_member_count)
      })
      .catch(() => {})

    return () => controller.abort()
  }, [])

  const online = data?.presence_count
  const sample = data?.members?.slice(0, 8) ?? []

  return (
    <Card className="h-full p-5">
      <div className="flex items-center gap-3">
        <span className="text-discord">
          <Icon name="discord" size={28} />
        </span>
        <div className="min-w-0">
          <p className="font-display font-semibold leading-snug text-heading">
            {data?.name ?? 'Project NexTech'}
          </p>
          <p className="font-mono text-xs text-faint">Discord server</p>
        </div>
      </div>

      {failed ? (
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Live server stats are unavailable right now. You can still join using the invite
          link.
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            {totalMembers != null && (
              <p className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-semibold text-accent-alt">
                  {totalMembers.toLocaleString('en-US')}
                </span>
                <span className="text-sm text-muted">members</span>
              </p>
            )}
            <p className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-semibold text-accent">
                {online ?? '—'}
              </span>
              <span className="text-sm text-muted">online</span>
            </p>
          </div>

          {sample.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {sample.map((member) => (
                <li key={member.id}>
                  <img
                    src={member.avatar_url}
                    alt=""
                    width="28"
                    height="28"
                    loading="lazy"
                    className="h-7 w-7 rounded-full border border-border"
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <p className="mt-5 font-mono text-[11px] leading-relaxed text-faint">
        Server ID {DISCORD.serverId}
      </p>
    </Card>
  )
}
