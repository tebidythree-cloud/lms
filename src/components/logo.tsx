import Image from 'next/image';
import { Building2 } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function Logo() {
  const logoImage = PlaceHolderImages.find((img) => img.id === 'company-logo');

  return (
    <div className="flex items-center gap-2">
      {logoImage ? (
         <Image
            src={logoImage.imageUrl}
            alt="Company Logo"
            width={32}
            height={32}
            className="rounded-md"
            data-ai-hint={logoImage.imageHint}
          />
      ) : (
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Building2 className="h-5 w-5" />
        </div>
      )}
      <h1 className="text-lg font-bold text-foreground">Saudi LMS</h1>
    </div>
  );
}
