import { OFFICIAL_CHANNELS } from '../../config/site'
import { Link } from 'react-router-dom'

export type SocialChannel = 'instagram' | 'linkedin' | 'github' | 'whatsapp' | 'facebook' | 'slack'

export function SocialMark({ channel }: { channel: SocialChannel }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true as const }
  if (channel === 'instagram') return <svg {...common}><rect x="3.25" y="3.25" width="17.5" height="17.5" rx="5" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.6" cy="6.7" r="1.1" fill="currentColor" /></svg>
  if (channel === 'linkedin') return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" /><path d="M7.2 10v7M7.2 7.4v.1M11 17v-7h3.1v1.1c.5-.8 1.3-1.3 2.4-1.3 2 0 3.3 1.3 3.3 3.7V17h-3v-3.1c0-1.2-.4-1.8-1.4-1.8s-1.5.7-1.5 1.8V17z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
  if (channel === 'facebook') return <svg {...common}><circle cx="12" cy="12" r="10" fill="currentColor" /><path d="M13.5 20v-7h2.4l.4-2.8h-2.8V8.4c0-.8.3-1.4 1.5-1.4h1.5V4.5c-.7-.1-1.5-.2-2.3-.2-2.3 0-3.8 1.4-3.8 3.9v2H8v2.8h2.4v7z" fill="white" /></svg>
  if (channel === 'github') return <svg {...common}><path fill="currentColor" d="M12 2.5a9.7 9.7 0 0 0-3.07 18.9c.49.09.66-.21.66-.47v-1.67c-2.7.59-3.27-1.15-3.27-1.15-.44-1.12-1.08-1.42-1.08-1.42-.88-.6.07-.59.07-.59.97.07 1.48 1 1.48 1 .86 1.47 2.25 1.05 2.8.8.09-.62.34-1.05.61-1.29-2.16-.24-4.43-1.08-4.43-4.81 0-1.06.38-1.93 1-2.61-.1-.24-.43-1.24.1-2.58 0 0 .82-.26 2.67.99a9.27 9.27 0 0 1 4.86 0c1.85-1.25 2.67-.99 2.67-.99.53 1.34.2 2.34.1 2.58.62.68 1 1.55 1 2.61 0 3.74-2.27 4.57-4.44 4.81.35.31.66.9.66 1.82v2.7c0 .26.18.56.67.47A9.7 9.7 0 0 0 12 2.5Z" /></svg>
  if (channel === 'whatsapp') return <svg {...common}><path d="M20.2 11.7a8.1 8.1 0 0 1-11.9 7.1L4 20l1.2-4.1a8.1 8.1 0 1 1 15-4.2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M9 8.3c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.4-.1.6.4.8 1 1.4 1.8 1.8.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.6-.4 1.2-.9 1.5-.5.4-1.2.5-1.9.3-1.2-.3-2.7-1.2-3.8-2.3-1-1.1-1.8-2.5-2-3.5-.2-.7.1-1.4.5-1.7z" fill="currentColor" /></svg>
  return <svg {...common}><path d="M6 4.5a2 2 0 1 0 0 4h3.4v-2A2 2 0 0 0 7.4 4.5zM18 4.5a2 2 0 1 0 0 4h-3.4v-2A2 2 0 0 1 16.6 4.5zM4 12a2 2 0 1 0 4 0V8.5H6A2 2 0 0 0 4 10.5zM20 12a2 2 0 1 0-4 0V8.5h2a2 2 0 0 1 2 2zM12 20a2 2 0 1 0 0-4H8.5v2A2 2 0 0 0 10.5 20zM12 4a2 2 0 1 0 0 4h4V6a2 2 0 0 0-2-2z" fill="currentColor" /></svg>
}

export function OfficialSocialLinks({ className = '' }: { className?: string }) {
  const channels: Array<{ key: SocialChannel; label: string; href: string }> = [
    { key: 'instagram', label: 'Instagram', href: OFFICIAL_CHANNELS.instagram },
    { key: 'linkedin', label: 'LinkedIn', href: OFFICIAL_CHANNELS.linkedin },
    { key: 'github', label: 'GitHub', href: OFFICIAL_CHANNELS.github },
    { key: 'whatsapp', label: 'WhatsApp', href: OFFICIAL_CHANNELS.whatsapp },
    { key: 'facebook', label: 'Facebook', href: OFFICIAL_CHANNELS.facebook },
    { key: 'slack', label: 'Slack', href: OFFICIAL_CHANNELS.slack },
  ]
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} aria-label="Official AsvaTech channels">
      {channels.map(({ key, label, href }) => {
        const content = <><SocialMark channel={key} /><span className="sr-only">{label}</span></>
        const className = 'social-link'
        return key === 'linkedin'
          ? <Link key={key} to={href} aria-label={label} title={label} className={className}>{content}</Link>
          : <a key={key} href={href} aria-label={label} title={label} className={className} target="_blank" rel="noreferrer">{content}</a>
      })}
    </div>
  )
}
