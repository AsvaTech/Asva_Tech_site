import enUS from '../../locales'
import { OFFICIAL_CHANNELS } from '../../config/site'
import { Page, PageHero } from '../../components/ui/PageElements'

export function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  if (kind === 'privacy') {
    return (
      <Page>
        <PageHero
          eyebrow={enUS.legal.privacyEyebrow}
          title={enUS.legal.privacyTitle}
          copy={enUS.legal.privacyDescription}
        />
        <section className="asva-section-reveal mx-auto max-w-4xl space-y-6 px-5 py-14">
          <div className="card p-6 space-y-3 text-sm leading-6 text-slate-700">
            <h2 className="text-lg font-black text-slate-900">{enUS.legal.informationCollected}</h2>
            <p>• {enUS.legal.contactFormData}</p>
            <p>• {enUS.legal.accountData}</p>
            <p>• {enUS.legal.projectInformation}</p>
          </div>
          <div className="card p-6 space-y-3 text-sm leading-6 text-slate-700">
            <h2 className="text-lg font-black text-slate-900">{enUS.legal.informationUse}</h2>
            <p>• {enUS.legal.respondToEnquiries}</p>
            <p>• {enUS.legal.sensitiveInformation}</p>
          </div>
          <div className="card p-6 space-y-2 text-sm leading-6 text-slate-700">
            <h2 className="text-lg font-black text-slate-900">{enUS.legal.questions}</h2>
            <p>
              {enUS.legal.privacyContact}{' '}
              <a href={OFFICIAL_CHANNELS.email} className="font-bold text-blue-700">{enUS.company.email}</a> or {enUS.company.whatsappPrefix}
              <span className="font-bold">{enUS.company.whatsapp}</span>.
            </p>
          </div>
        </section>
      </Page>
    )
  }

  return (
    <Page>
      <PageHero
        eyebrow={enUS.legal.termsEyebrow}
        title={enUS.legal.termsTitle}
        copy={enUS.legal.termsDescription}
      />
      <section className="asva-section-reveal mx-auto max-w-4xl space-y-6 px-5 py-14">
        <div className="card p-6 space-y-2 text-sm leading-6 text-slate-700">
          <h2 className="text-lg font-black text-slate-900">{enUS.legal.scopeAndDelivery}</h2>
          <p>• {enUS.legal.scopeDeliverables}</p>
          <p>• {enUS.legal.scopeChanges}</p>
        </div>
        <div className="card p-6 space-y-2 text-sm leading-6 text-slate-700">
          <h2 className="text-lg font-black text-slate-900">{enUS.legal.thirdPartyAndHandover}</h2>
          <p>• {enUS.legal.thirdPartyCosts}</p>
          <p>• {enUS.legal.handover}</p>
        </div>
      </section>
    </Page>
  )
}
