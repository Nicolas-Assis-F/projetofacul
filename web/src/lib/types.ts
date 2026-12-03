export interface Situation { id: number; nameSituation: string }
export interface NamedItem { id: number; name: string }

export interface User {
  id: number;
  name: string;
  email: string;
  situationId: number;
  situation?: Situation;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  productSituationId: number;
  productCategoryId: number;
  productSituation?: NamedItem;
  productCategory?: NamedItem;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Catalogs {
  situations: Situation[];
  productCategories: NamedItem[];
  productSituations: NamedItem[];
}

export interface Stats {
  users: number;
  products: number;
  averagePrice: number;
  byCategory: Array<NamedItem & { total: number }>;
  bySituation: Array<NamedItem & { total: number }>;
}
