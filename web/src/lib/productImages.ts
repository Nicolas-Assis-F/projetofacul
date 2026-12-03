/** Fotos locais dos produtos de demonstração, servidas em /images/products. */
const DEMO_SLUGS = [
  "fone-bluetooth-aurora",
  "smartwatch-pulse-2",
  "caixa-de-som-portatil-boom",
  "teclado-mecanico-lumen",
  "camiseta-algodao-organico",
  "jaqueta-corta-vento-trilha",
  "tenis-casual-couro",
  "cafe-especial-do-cerrado-500g",
  "azeite-extra-virgem-500ml",
  "mel-silvestre-1kg",
  "kit-vasos-ceramica",
  "luminaria-de-mesa-arco",
  "jogo-de-cama-percal-200-fios",
  "bola-de-futebol-pro",
  "tapete-de-yoga-antiderrapante",
  "garrafa-termica-inox-1l",
] as const;

export function demoProductImage(slug: string): string {
  return `/images/products/${slug}.jpg`;
}

const DEMO = new Set<string>(DEMO_SLUGS);

/**
 * Foto do produto. `imageUrl` do cadastro tem prioridade.
 * `null` significa que o cadastro pediu para ficar sem foto.
 * Sem o campo (API antiga), os produtos de demonstração usam a foto local.
 */
export function productImageSrc(product: { slug?: string; imageUrl?: string | null }): string | null {
  const fromApi = product.imageUrl?.trim();
  if (fromApi) return fromApi;
  if (product.imageUrl === null) return null;
  if (product.slug && DEMO.has(product.slug)) return demoProductImage(product.slug);
  return null;
}

export const CATEGORY_IMAGES: Record<string, string> = {
  "Eletrônicos": demoProductImage("fone-bluetooth-aurora"),
  "Roupas": demoProductImage("jaqueta-corta-vento-trilha"),
  "Alimentos e Bebidas": demoProductImage("cafe-especial-do-cerrado-500g"),
  "Casa e Jardim": demoProductImage("kit-vasos-ceramica"),
  "Esportes": demoProductImage("bola-de-futebol-pro"),
};

export const HERO_SHOTS = [
  { slug: "cafe-especial-do-cerrado-500g", name: "Café Especial do Cerrado" },
  { slug: "fone-bluetooth-aurora", name: "Fone Bluetooth Aurora" },
  { slug: "kit-vasos-ceramica", name: "Kit Vasos Cerâmica" },
] as const;

export const AUTH_SHOTS = [
  { slug: "fone-bluetooth-aurora", name: "Fone Bluetooth Aurora" },
  { slug: "cafe-especial-do-cerrado-500g", name: "Café Especial do Cerrado" },
  { slug: "bola-de-futebol-pro", name: "Bola de Futebol Pro" },
  { slug: "kit-vasos-ceramica", name: "Kit Vasos Cerâmica" },
] as const;
