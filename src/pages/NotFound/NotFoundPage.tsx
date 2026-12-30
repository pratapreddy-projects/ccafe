import { Coffee } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { photo } from '@/data/images'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { buttonClasses } from '@/utils/styles'

export default function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <PageHeader eyebrow="404" title="This cup is empty" description="The page you're looking for has been moved, finished, or never existed." image={photo('blackBoard', 1600)}>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link to="/" className={buttonClasses('primary', 'lg')}>
          <Coffee className="h-5 w-5" aria-hidden="true" /> Back home
        </Link>
        <Link to="/menu" className={buttonClasses('outline-light', 'lg')}>
          Browse the menu
        </Link>
      </div>
    </PageHeader>
  )
}
