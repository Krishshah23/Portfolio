import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { Dish } from "@/data/kitchen";
import { Lit } from "./table/Lit";
import type { Garnish } from "./table/stage";

/*
 * What each dish is served with: its own spice, the same one wherever the dish
 * turns up. On the menu it stays by the top corners, clear of the words
 * below. `menu` is for the tray on the menu, `page` for the dish's own page.
 */
const served: Record<string, { menu: readonly Garnish[]; page: readonly Garnish[] }> = {
  pathpilot: {
    menu: [
      { what: "marigolds", x: 0.985, y: 0.965, size: 200, turn: 0.4, lift: 6 },
      { what: "bayLeaf", x: 0.02, y: 0.06, size: 170, turn: 2.3, lift: 7 },
    ],
    page: [
      { what: "marigolds", x: 0.965, y: 0.94, size: 190, turn: 0.4, lift: 6 },
      { what: "bayLeaf", x: 0.02, y: 0.05, size: 170, turn: 2.3, lift: 7 },
    ],
  },
  sudoku: {
    menu: [{ what: "anise", x: 0.985, y: 0.03, size: 150, lift: 6 }],
    page: [{ what: "anise", x: 0.985, y: 0.04, size: 190, lift: 6 }, { what: "cardamom", x: -0.01, y: 0.84, size: 150, turn: 1.1, lift: 6 }],
  },
  brainbrew: {
    menu: [{ what: "chillies", x: 0.965, y: 0.05, size: 185, turn: 0.75, lift: 6 }],
    page: [{ what: "chillies", x: 0.975, y: 0.96, size: 230, turn: -0.5, lift: 6 }, { what: "chilli", x: 0.02, y: 0.03, size: 190, turn: 2.5, lift: 7 }],
  },
  intervyuh: {
    menu: [{ what: "cardamom", x: 0.02, y: 0.05, size: 165, turn: 0.3, lift: 6 }],
    page: [{ what: "cardamom", x: 0.985, y: 0.88, size: 200, turn: 0.3, lift: 6 }, { what: "cardamom", x: 0.02, y: 0.03, size: 160, turn: 2.2, lift: 7 }],
  },
  crictalx: {
    menu: [{ what: "deepMarigold", x: 0.99, y: 0.02, size: 150, lift: 5 }, { what: "petals", x: 0.75, y: -0.04, size: 170, turn: 0.5, lift: 2 }],
    page: [{ what: "deepMarigold", x: 0.985, y: 0.04, size: 185, lift: 5 }, { what: "petals", x: 0.0, y: 0.8, size: 190, turn: 1.2, lift: 7 }],
  },
  spicegarden: {
    menu: [{ what: "cinnamon", x: 0.03, y: 0.03, size: 180, turn: -0.75, lift: 7 }],
    page: [{ what: "cinnamon", x: 0.98, y: 0.96, size: 220, turn: -0.7, lift: 7 }, { what: "bayLeaf", x: 0.0, y: 0.06, size: 170, turn: 2.2, lift: 7 }],
  },
  wanderlux: {
    menu: [{ what: "bay", x: 0.97, y: 0.05, size: 190, turn: 0.9, lift: 7 }],
    page: [{ what: "bay", x: 0.985, y: 0.95, size: 230, turn: 0.9, lift: 7 }, { what: "yellowMarigold", x: 0.02, y: 0.05, size: 140, lift: 5 }],
  },
};

const plain: readonly Garnish[] = [];
export const garnishFor = (slug: string, where: "menu" | "page") => served[slug]?.[where] ?? plain;

/** A hammered brass tray with a picture in it. The frame is as wide as the tray's padding (see .k-tray). */
export default function Tray({
  children, garnish = plain, className = "", style,
}: { children: ReactNode; garnish?: readonly Garnish[]; className?: string; style?: CSSProperties }) {
  return (
    <span className={`k-tray ${className}`} style={style}>
      <span className="k-tray-well">{children}</span>
      <Lit kind="tray" garnish={garnish} pad={garnish.length ? 110 : 40} />
    </span>
  );
}

/** A dish on its tray as the menu shows it: its picture, or for the chef's pick the cut-out card on its colour. */
export function PlatedTray({
  dish, sizes, garnish, eager,
}: { dish: Dish; sizes: string; garnish?: readonly Garnish[]; eager?: boolean }) {
  const { card, tile } = dish.plating;
  const loading = eager ? "eager" : "lazy";
  return (
    <Tray garnish={garnish} style={card && ({ "--well": card.colour } as CSSProperties)}>
      {card ? (
        <Image src={card.src} alt="" width={card.width} height={card.height} sizes={sizes} loading={loading} className="k-tray-card" />
      ) : (
        <Image src={tile} alt="" fill sizes={sizes} loading={loading} />
      )}
    </Tray>
  );
}
