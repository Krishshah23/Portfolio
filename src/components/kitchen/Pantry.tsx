"use client";

import { useState, type MouseEvent } from "react";
import { dishes } from "@/data/kitchen";
import blocks from "@/data/pantryBlocks.json";
import { stack } from "@/data/site";
import { Lit } from "./table/Lit";

// Pantry items that also appear in a dish's ingredients become filters on the menu.
const normTech = (s: string) => s.toLowerCase().replace(/\s*\(.*\)$/, "").replace(/\.js$/, "").replace(/^(html|css)\d$/, "$1");
const dishTech = new Set(dishes.flatMap((d) => d.tech.map(normTech)));
const ingredient = (item: string) =>
  dishTech.has(normTech(item)) ? item.replace(/\.js$/, "").replace(/^(HTML|CSS)\d$/, "$1") : null;

const sentence = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

/*
 * Where the spice box's bowls are, in percent: one in the middle, six around it
 * from the top. They're part of the model (scripts/table/scene.py, "dabba").
 */
const dabbaLayout = [
  ...Array.from({ length: 6 }, (_, k) => ({ x: 50 + 30.3 * Math.sin((k * Math.PI) / 3), y: 50 - 30.3 * Math.cos((k * Math.PI) / 3) })),
  { x: 50, y: 50 },
].map(({ x, y }) => ({ left: `${x.toFixed(2)}%`, top: `${y.toFixed(2)}%` }));
const groups = Object.entries(stack).slice(0, dabbaLayout.length);

/** The block under the mouse. They're part of the model too, so this knows them only by their place in the bowl. */
function blockAt(group: string, e: MouseEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - box.left) / box.width) * 2 - 1, y = ((e.clientY - box.top) / box.height) * 2 - 1;
  return (blocks as Record<string, Block[]>)[group]?.find((b) => Math.max(Math.abs(x - b.x), Math.abs(y - b.y)) < b.half * 1.08)?.name ?? null;
}
type Block = { name: string; x: number; y: number; half: number };

/**
 * The stack as a masala dabba: a bowl for each kind of tool, with the best known ones
 * lying in it as blocks, and everything in it alongside. A block works like its chip
 * in the list, which is there for the keyboard and screen readers.
 */
export default function Pantry({ onPick }: { onPick: (q: string) => void }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const [block, setBlock] = useState<string | null>(null);
  const shown = near ?? chosen;

  return (
    <section id="pantry" aria-labelledby="pantry-title" className="k-section">
      <div className="k-pantry">
        <div className="k-dabba-box">
          <div className="k-dabba">
            <Lit kind="dabba" pad={100} />
            <ul className="k-dabba-bowls" aria-label="Kinds of ingredients">
              {groups.map(([group], i) => (
                <li key={group} style={dabbaLayout[i]}>
                  <button
                    type="button"
                    className="k-dabba-bowl"
                    aria-pressed={chosen === group}
                    onClick={(e) => {
                      const hit = e.detail > 0 ? blockAt(group, e) : null; // 0 is the keyboard
                      const q = hit && ingredient(hit);
                      if (q) onPick(q);
                      else setChosen(chosen === group && !hit ? null : group);
                    }}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setNear(group)}
                    onPointerMove={(e) => e.pointerType === "mouse" && setBlock(blockAt(group, e))}
                    onPointerLeave={() => { setNear(null); setBlock(null); }}
                  >
                    <span className="k-katori-name">{(near === group && block) || sentence(group)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="k-pantry-text">
          <h2 id="pantry-title" className="k-h2">Pantry</h2>
          <p className="k-sec-note">What I cook with. Pick an ingredient to see the dishes made with it.</p>
          <dl className="k-shelves" data-picking={shown ? "" : undefined}>
            {Object.entries(stack).map(([group, items]) => (
              <div key={group} data-shown={shown === group ? "" : undefined}>
                <dt>{sentence(group)}</dt>
                <dd>
                  {items.map((item) => {
                    const q = ingredient(item);
                    return q ? (
                      <button key={item} type="button" onClick={() => onPick(q)} className="k-chip k-chip--link" data-near={block === item ? "" : undefined}
                        aria-label={`${item}: show the dishes made with it`}>
                        {item}
                      </button>
                    ) : (
                      <span key={item} className="k-chip" data-near={block === item ? "" : undefined}>{item}</span>
                    );
                  })}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
