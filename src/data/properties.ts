export interface Property {
  id: string;
  title: string;
  description: string;
  type: "apartment" | "home";
  location: string;
  address: string;
  squareMeters: number;
  rooms: number;
  bathrooms: number;
  floor?: number;
  totalFloors?: number;
  priceOriginal: number;
  priceDiscounted?: number;
  amenities: string[];
  photos: string[];
  isFeatured: boolean;
  status: "active" | "sold" | "archived";
  viewsCount: number;
  createdAt: string;
}

export const properties: Property[] = [
  {
    id: "1",
    title: "Apartament Modern në Bllok",
    description: "Apartament i ri me dizajn modern në zemër të Bllokut. Ndërtim cilësor, dritë natyrale, dhe pamje e mrekullueshme. Ideal për familje të reja ose profesionistë. Ndodhet pranë restoranteve, kafeneve, dhe transportit publik.",
    type: "apartment",
    location: "Tiranë, Bllok",
    address: "Rruga Ismail Qemali, Tiranë",
    squareMeters: 95,
    rooms: 3,
    bathrooms: 2,
    floor: 5,
    totalFloors: 8,
    priceOriginal: 125000,
    priceDiscounted: 112000,
    amenities: ["Ballkon", "Parking", "Ashensor", "Ngrohje Qendrore", "Mobiluar"],
    photos: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80",
    ],
    isFeatured: true,
    status: "active",
    viewsCount: 342,
    createdAt: "2026-02-15",
  },
  {
    id: "2",
    title: "Vilë Luksoze në Liqenin e Thatë",
    description: "Vilë e bukur me kopsht të madh dhe pishina private. Tre kate me materiale premium. Zona më e kërkuar e Tiranës, afër natyrës por edhe qendrës së qytetit.",
    type: "home",
    location: "Tiranë, Liqeni i Thatë",
    address: "Rruga e Elbasanit, Tiranë",
    squareMeters: 280,
    rooms: 5,
    bathrooms: 3,
    priceOriginal: 450000,
    amenities: ["Kopsht", "Pishinë", "Garazh", "Ngrohje Qendrore", "Sistem Sigurie", "Pamje Panoramike"],
    photos: [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    ],
    isFeatured: true,
    status: "active",
    viewsCount: 528,
    createdAt: "2026-01-20",
  },
  {
    id: "3",
    title: "Apartament 2+1 në Qendër",
    description: "Apartament i rinovuar plotësisht në qendër të Tiranës. Vendndodhje perfekte, pranë gjithçkaje. I përshtatshëm për çifte ose familje të vogla.",
    type: "apartment",
    location: "Tiranë, Qendër",
    address: "Bulevardi Dëshmorët e Kombit, Tiranë",
    squareMeters: 72,
    rooms: 2,
    bathrooms: 1,
    floor: 3,
    totalFloors: 6,
    priceOriginal: 89000,
    priceDiscounted: 79900,
    amenities: ["Ballkon", "Ashensor", "Ngrohje", "Rinovuar"],
    photos: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
      "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800&q=80",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80",
    ],
    isFeatured: false,
    status: "active",
    viewsCount: 189,
    createdAt: "2026-02-28",
  },
  {
    id: "4",
    title: "Shtëpi me Kopsht në Sauk",
    description: "Shtëpi e bukur dy-katëshe me kopsht të madh, në zonën e qetë të Saukut. Ideale për familje. Afër shkollave dhe supermarketeve.",
    type: "home",
    location: "Tiranë, Sauk",
    address: "Rruga e Saukut, Tiranë",
    squareMeters: 180,
    rooms: 4,
    bathrooms: 2,
    priceOriginal: 220000,
    priceDiscounted: 198000,
    amenities: ["Kopsht", "Garazh", "Ngrohje Qendrore", "Depo"],
    photos: [
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
      "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80",
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80",
    ],
    isFeatured: true,
    status: "active",
    viewsCount: 275,
    createdAt: "2026-03-01",
  },
  {
    id: "5",
    title: "Studio Moderne në Don Bosko",
    description: "Studio e re, e pajisur plotësisht. Perfekte për studentë ose profesionistë të rinj. Ndërtim i vitit 2025.",
    type: "apartment",
    location: "Tiranë, Don Bosko",
    address: "Rruga Don Bosko, Tiranë",
    squareMeters: 45,
    rooms: 1,
    bathrooms: 1,
    floor: 7,
    totalFloors: 10,
    priceOriginal: 52000,
    amenities: ["Ballkon", "Ashensor", "Mobiluar", "Klima"],
    photos: [
      "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&q=80",
      "https://images.unsplash.com/photo-1495433324511-bf8e92934d90?w=800&q=80",
    ],
    isFeatured: false,
    status: "active",
    viewsCount: 156,
    createdAt: "2026-03-05",
  },
  {
    id: "6",
    title: "Penthouse me Pamje në Liqen",
    description: "Penthouse ekskluziv me pamje spektakolare të liqenit artificial. Tavan i lartë, tarracë e madhe, dhe materiale luksoze. Mundësi e rrallë.",
    type: "apartment",
    location: "Tiranë, Liqeni Artificial",
    address: "Bulevardi Gjergj Fishta, Tiranë",
    squareMeters: 150,
    rooms: 3,
    bathrooms: 2,
    floor: 12,
    totalFloors: 12,
    priceOriginal: 320000,
    priceDiscounted: 289000,
    amenities: ["Tarracë", "Parking", "Ashensor", "Pamje Panoramike", "Portier 24/7", "Pishinë"],
    photos: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80",
    ],
    isFeatured: true,
    status: "active",
    viewsCount: 412,
    createdAt: "2026-02-10",
  },
];

export const getProperty = (id: string) => properties.find((p) => p.id === id);
export const getFeatured = () => properties.filter((p) => p.isFeatured && p.status === "active");
export const getActive = () => properties.filter((p) => p.status === "active");

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("de-DE").format(price) + " €";

export const getDiscountPercent = (original: number, discounted?: number) => {
  if (!discounted || discounted >= original) return 0;
  return Math.round(((original - discounted) / original) * 100);
};
