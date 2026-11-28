import type { LegalKind } from '../../types';
import Page from '../../components/layout/Page';
import PageHero from '../../components/layout/PageHero';

export default function LegalPage({ kind }: { kind: LegalKind }) {
  if (kind === 'privacy')
    return (
      <Page>
        <PageHero
          eyebrow='Privacy'
          title='Privacy Policy'
          copy='Our DPDP Act-ready approach to data and client trust.'
        />
        <article className='prose mx-auto max-w-4xl px-5 py-16 prose-slate'>
          <h2>Information Collected</h2>
          <p>
            We collect contact form details, project files, work emails and
            analytics information.
          </p>
          <h2>How Data Is Used</h2>
          <p>
            Data is used for quotations, communication, account management and
            service delivery. We never sell client data.
          </p>
          <h2>Contact</h2>
          <p>
            For access, correction or deletion requests, contact{' '}
            <a href='mailto:info@asvatech.in'>info@asvatech.in</a>.
          </p>
        </article>
      </Page>
    );

  return (
    <Page>
      <PageHero
        eyebrow='Legal'
        title='Terms & Conditions'
        copy='Clear commercial terms protecting scope, quality and ownership.'
      />
      <article className='prose mx-auto max-w-4xl px-5 py-16 prose-slate'>
        <h2>Payment Milestones</h2>
        <p>
          <b>40%</b> advance, <b>30%</b> at the first working demo, and{' '}
          <b>30%</b> before final delivery.
        </p>
        <h2>Revisions & Scope</h2>
        <p>
          Extra features outside the approved scope require a separate
          change-request quotation.
        </p>
        <h2>Intellectual Property</h2>
        <p>
          Final assets transfer to the client after full agreed payment is
          cleared.
        </p>
      </article>
    </Page>
  );
}
