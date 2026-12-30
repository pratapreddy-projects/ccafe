import { useAppSelector } from '@/app/hooks'
import { AboutSection } from '@/components/home/AboutSection'
import { CategoriesSection } from '@/components/home/CategoriesSection'
import { HeroSection } from '@/components/home/HeroSection'
import { NewsletterSection } from '@/components/home/NewsletterSection'
import { OffersSection } from '@/components/home/OffersSection'
import { ProductShowcase } from '@/components/home/ProductShowcase'
import { TestimonialsSection } from '@/components/home/TestimonialsSection'
import { WhyChooseUsSection } from '@/components/home/WhyChooseUsSection'
import { selectBestSellers, selectFeaturedProducts } from '@/features/products/productsSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function HomePage() {
  useDocumentTitle()
  const featured = useAppSelector(selectFeaturedProducts)
  const bestSellers = useAppSelector(selectBestSellers)

  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <ProductShowcase
        id="featured"
        eyebrow="Featured"
        title={
          <>
            The barista&apos;s <span className="text-caramel-500 italic">selection</span>
          </>
        }
        description="Hand-picked favourites from our head barista — seasonal, signature and simply stunning."
        products={featured.slice(0, 4)}
        className="py-20 md:py-28"
      />
      <OffersSection />
      <ProductShowcase
        id="bestsellers"
        eyebrow="Best sellers"
        title="Most loved by our community"
        description="The cups our regulars reorder again and again."
        products={bestSellers.slice(0, 8)}
        className="bg-cream-200/60 py-20 md:py-28"
      />
      <AboutSection />
      <WhyChooseUsSection />
      <TestimonialsSection />
      <NewsletterSection />
    </>
  )
}
