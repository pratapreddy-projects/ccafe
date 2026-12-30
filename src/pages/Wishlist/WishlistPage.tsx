import { PageHeader } from '@/components/common/PageHeader'
import { WishlistContent } from '@/components/products/WishlistContent'
import { photo } from '@/data/images'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function WishlistPage() {
  useDocumentTitle('Wishlist')
  return (
    <>
      <PageHeader eyebrow="Wishlist" title="Saved for later" description="The coffees you're dreaming about." image={photo('latteArtTop2', 1600)} />
      <div className="container-luxe py-12 md:py-16">
        <WishlistContent />
      </div>
    </>
  )
}
