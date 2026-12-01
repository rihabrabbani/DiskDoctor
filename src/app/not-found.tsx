import { Metadata } from 'next'
import TrackNotFound from '@/components/analytics/TrackNotFound'
import PageShell from '@/components/ui/PageShell'
import { Container } from '@/components/ui/Section'
import Button, { ArrowLink } from '@/components/ui/Button'

export const metadata: Metadata = {
  title: 'Page Not Found - 404',
  description: 'The page you are looking for could not be found.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function NotFound() {
  return (
    <PageShell>
      <TrackNotFound />
      <section className="dd-hero">
        <Container>
          <span className="dd-eyebrow">404</span>
          <h1 className="dd-h1">Page Not Found</h1>
          <p className="dd-lead mt-6">
            The page you are looking for could not be found. It might have been moved, deleted, or you entered the wrong URL.
          </p>
          <div className="dd-actions mt-8">
            <Button href="/">Go Home</Button>
          </div>
          <p className="dd-muted mt-12">Popular pages:</p>
          <ul className="dd-actions mt-3">
            <li>
              <ArrowLink href="/blog">Blog</ArrowLink>
            </li>
            <li>
              <ArrowLink href="/services/windows-recovery">Services</ArrowLink>
            </li>
            <li>
              <ArrowLink href="/contact">Contact</ArrowLink>
            </li>
          </ul>
        </Container>
      </section>
    </PageShell>
  )
}
