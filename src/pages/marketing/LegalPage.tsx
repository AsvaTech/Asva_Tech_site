import { COMPANY_EMAIL, WHATSAPP_ONLY } from '../../config/site'
import { Page, PageHero } from '../../components/ui/PageElements'

export function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  if (kind === 'privacy') {
    return (
      <Page>
        <PageHero
          eyebrow="Privacy"
          title="Privacy Policy"
          copy="How information submitted through this site is used."
        />
        <section className="asva-section-reveal mx-auto max-w-4xl space-y-6 px-5 py-14">
          <div className="card p-6 space-y-3 text-sm leading-6 text-slate-700">
            <h2 className="text-lg font-black text-slate-900">Information Collected</h2>
            <p>• Contact Form Data: Full name, work email, phone/WhatsApp number, and project brief.</p>
            <p>• Account Data: Information entered when registering or signing in.</p>
            <p>• Project Information: Details or files you choose to share while discussing work.</p>
          </div>
          <div className="card p-6 space-y-3 text-sm leading-6 text-slate-700">
            <h2 className="text-lg font-black text-slate-900">How Information Is Used</h2>
            <p>• To respond to enquiries, manage accounts, and discuss or deliver requested work.</p>
            <p>• Please do not submit passwords, payment details, or other sensitive information through the contact form.</p>
          </div>
          <div className="card p-6 space-y-2 text-sm leading-6 text-slate-700">
            <h2 className="text-lg font-black text-slate-900">Questions</h2>
            <p>
              For questions about information you have submitted, contact{' '}
              <a href={`mailto:${COMPANY_EMAIL}`} className="font-bold text-blue-700">{COMPANY_EMAIL}</a> or WhatsApp only:{' '}
              <span className="font-bold">{WHATSAPP_ONLY}</span>.
            </p>
          </div>
        </section>
      </Page>
    )
  }

  return (
    <Page>
      <PageHero
        eyebrow="Terms"
        title="Terms & Conditions"
        copy="Project-specific scope and commercial terms will be agreed with you before work begins."
      />
      <section className="asva-section-reveal mx-auto max-w-4xl space-y-6 px-5 py-14">
        <div className="card p-6 space-y-2 text-sm leading-6 text-slate-700">
          <h2 className="text-lg font-black text-slate-900">Scope and delivery</h2>
          <p>• Deliverables, review points, timing, and fees are agreed for each engagement.</p>
          <p>• Changes to scope may affect timing and cost and should be agreed before proceeding.</p>
        </div>
        <div className="card p-6 space-y-2 text-sm leading-6 text-slate-700">
          <h2 className="text-lg font-black text-slate-900">Third-party services and handover</h2>
          <p>• Any required hosting, domains, paid APIs, or other third-party costs will be discussed as part of the project scope.</p>
          <p>• Source code, assets, and handover arrangements will be described in the project agreement.</p>
        </div>
      </section>
    </Page>
  )
}
