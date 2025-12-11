import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { mockCurrentUser } from '@/lib/mock-data';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function WelcomeBanner() {
  const bannerBg = PlaceHolderImages.find(img => img.id === 'welcome-banner-bg');

  return (
    <Card className="overflow-hidden rounded-2xl shadow-none border-0 relative">
      <CardContent className="p-0">
        {bannerBg && (
          <Image
            src={bannerBg.imageUrl}
            alt="Welcome banner background"
            fill
            className="object-cover"
            data-ai-hint={bannerBg.imageHint}
          />
        )}
        <div className="relative p-8 !pb-0 bg-gradient-to-l from-black/60 to-transparent">
            <h2 className="text-3xl font-bold text-white mb-2">
            أهلاً بعودتك، {mockCurrentUser.name.split(' ')[0]}!
            </h2>
            <p className="text-lg text-white/90 max-w-2xl">
            "الاستثمار في المعرفة يحقق أفضل الفوائد." - بنجامين فرانكلين
            </p>
        </div>
      </CardContent>
    </Card>
  );
}
