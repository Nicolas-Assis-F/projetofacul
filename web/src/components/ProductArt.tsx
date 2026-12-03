import {
  BedDouble, Bike, Coffee, CupSoda, Droplet, Dumbbell, Flower2, Footprints, Headphones, Keyboard,
  Lamp, LucideIcon, Package, Shirt, Speaker, Trophy, Watch, Wheat, Hexagon, Volleyball,
} from "lucide-react";

const THEMES: Array<{ match: RegExp; icon: LucideIcon; hue: string }> = [
  { match: /eletr|electr/i, icon: Headphones, hue: "var(--art-blue)" },
  { match: /roup|cloth/i, icon: Shirt, hue: "var(--art-rose)" },
  { match: /aliment|food|bebid/i, icon: Coffee, hue: "var(--art-amber)" },
  { match: /casa|home|jard/i, icon: Flower2, hue: "var(--art-green)" },
  { match: /esport|sport/i, icon: Dumbbell, hue: "var(--art-violet)" },
];

/** Ícone específico pelo nome do produto; se não reconhecer, usa o da categoria. */
const BY_NAME: Array<[RegExp, LucideIcon]> = [
  [/fone|headphone/i, Headphones], [/rel[oó]gio|watch/i, Watch], [/som|speaker/i, Speaker],
  [/teclado|keyboard/i, Keyboard], [/camis|jaqueta|blusa|shirt/i, Shirt], [/t[eê]nis|sapato|shoe/i, Footprints],
  [/caf[eé]|coffee/i, Coffee], [/azeite|[oó]leo|oil/i, Droplet], [/mel\b|honey/i, Hexagon], [/trigo|p[aã]o|arroz/i, Wheat],
  [/vaso|planta/i, Flower2], [/lumin|l[aâ]mpada|lamp/i, Lamp], [/cama|len[cç]ol|bed/i, BedDouble],
  [/bola|ball/i, Volleyball], [/garrafa|bottle/i, CupSoda], [/bike|bicic/i, Bike], [/yoga|trof|medal/i, Trophy],
];

export function ProductArt({ category, name, size = "md" }: { category?: string; name: string; size?: "sm" | "md" | "lg" }) {
  const theme = THEMES.find((t) => t.match.test(category ?? "")) ?? { icon: Package, hue: "var(--art-slate)" };
  const Icon = BY_NAME.find(([re]) => re.test(name))?.[1] ?? theme.icon;
  const seed = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return (
    <div className={`art art--${size}`} style={{ "--hue": theme.hue, "--rot": `${seed % 360}deg` } as React.CSSProperties} aria-hidden>
      <span className="art__ring" />
      <span className="art__dot" />
      <Icon className="art__icon" strokeWidth={1.4} />
    </div>
  );
}
