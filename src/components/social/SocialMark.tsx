import { OFFICIAL_CHANNELS } from '../../config/site'
import enUS from '../../locales'
import {
  FaFacebookF,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaSlack,
  FaWhatsapp,
} from 'react-icons/fa6'
import type { IconType } from 'react-icons'

export type SocialChannel = 'instagram' | 'linkedin' | 'github' | 'whatsapp' | 'facebook' | 'slack'
const channelLabels: Record<SocialChannel, string> = enUS.social
const socialIcons: Record<SocialChannel, IconType> = {
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
  github: FaGithub,
  whatsapp: FaWhatsapp,
  facebook: FaFacebookF,
  slack: FaSlack,
}

export function SocialMark({ channel }: { channel: SocialChannel }) {
  const Icon = socialIcons[channel]
  return <Icon size={20} aria-hidden="true" focusable="false" />
}

export function OfficialSocialLinks({ className = '' }: { className?: string }) {
  const channels: Array<{ key: SocialChannel; label: string; href: string }> = [
    { key: 'instagram', label: channelLabels.instagram, href: OFFICIAL_CHANNELS.instagram },
    { key: 'linkedin', label: channelLabels.linkedin, href: OFFICIAL_CHANNELS.linkedin },
    { key: 'github', label: channelLabels.github, href: OFFICIAL_CHANNELS.github },
    { key: 'whatsapp', label: channelLabels.whatsapp, href: OFFICIAL_CHANNELS.whatsapp },
    { key: 'facebook', label: channelLabels.facebook, href: OFFICIAL_CHANNELS.facebook },
    { key: 'slack', label: channelLabels.slack, href: OFFICIAL_CHANNELS.slack },
  ]
  const availableChannels = channels.filter(({ href }) => /^https?:\/\//i.test(href))

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} aria-label={enUS.footer.socialLabel}>
      {availableChannels.map(({ key, label, href }) => (
        <a key={key} href={href} aria-label={label} title={label} data-channel={key} className={`social-link social-link--${key}`} target="_blank" rel="noreferrer">
          <SocialMark channel={key} />
          <span className="sr-only">{label}</span>
        </a>
      ))}
    </div>
  )
}
