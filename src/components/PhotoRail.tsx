"use client";

import { useEffect, useState } from "react";
import PhotoCard from "@/components/PhotoCard";
import type { Photograph } from "@/data/photographs";
import { shuffle } from "@/lib/shuffle";

type Props = {
  photos: Photograph[];
  label: string;
  className?: string;
  priorityCount?: number;
};

export default function PhotoRail({ photos, label, className = "", priorityCount = 0 }: Props) {
  const [shuffledPhotos, setShuffledPhotos] = useState(photos);

  useEffect(() => {
    setShuffledPhotos(shuffle(photos));
  }, [photos]);

  return (
    <div className={`photo-rail ${className}`} role="group" aria-label={label}>
      {shuffledPhotos.map((photo, index) => (
        <PhotoCard
          key={photo.src ?? `${photo.title}-${index}`}
          photo={photo}
          index={index}
          priority={index < priorityCount}
        />
      ))}
    </div>
  );
}
