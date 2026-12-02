export interface Product {
  // number у products.json, string у phones/tablets/accessories.json
  id: string | number;
  category: string;
  phoneId?: string;
  itemId?: string;
  name: string;
  fullPrice?: number;
  price?: number;
  priceRegular?: number;
  priceDiscount?: number;
  screen: string;
  capacity: string;
  color: string;
  ram: string;
  year?: number;
  image?: string;
  imageUrl?: string;
  images?: string[];
}

export interface ProductDescription {
  title: string;
  text: string[];
}

export interface ProductDetails extends Product {
  id: string;
  namespaceId: string;
  capacityAvailable: string[];
  colorsAvailable: string[];
  description: ProductDescription[];
  resolution: string;
  processor: string;
  zoom?: string;
  cell: string[];
  camera?: string;
  images: string[];
}
