export interface YantraData {
  id: string;
  name: string;
  image: string;
  description: string;
}

export interface YantraCalculationResult {
  yantra: string;
  latitude: number;
  longitude: number;
  dimensions: {
    [key: string]: number | string;
  };
  description: string;
}

export interface StarfieldConfig {
  count: number;
  speed: number;
  size: {
    min: number;
    max: number;
  };
}

export interface CarouselState {
  currentIndex: number;
  isTransitioning: boolean;
  visibleCount: number;
  slideWidth: number;
}
