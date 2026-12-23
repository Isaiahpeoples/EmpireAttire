import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { Card, CardContent } from '@/components/ui/card'
import Image from 'next/image'
import hero1 from '@/public/images/hero1.jpeg'
import hero2 from '@/public/images/hero2.jpg'
import hero3 from '@/public/images/hero3.jpeg'
import hero4 from '@/public/images/hero4.jpg'

const carouselImages = [
  { src: hero1, alt: 'Empire Attire lookbook image one' },
  { src: hero2, alt: 'Empire Attire lookbook image two' },
  { src: hero3, alt: 'Empire Attire lookbook image three' },
  { src: hero4, alt: 'Empire Attire lookbook image four' },
]

function HeroCarousel() {
  return (
    <div>
      <Carousel>
        <CarouselContent>
          {carouselImages.map((image) => {
            return (
              <CarouselItem key={image.alt}>
                <Card>
                  <CardContent className="p-2">
                    <Image
                      src={image.src}
                      alt={image.alt}
                      className="w-full h-[18rem] md:h-[24rem] rounded-md object-cover"
                      priority
                    />
                  </CardContent>
                </Card>
              </CarouselItem>
            )
          })}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  )
}
export default HeroCarousel
