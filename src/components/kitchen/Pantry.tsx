"use client";

import { useState } from "react";
import { dishes } from "@/data/kitchen";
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

/** The stack as a masala dabba: a bowl for each kind of tool, and what's in it alongside. */
export default function Pantry({ onPick }: { onPick: (q: string) => void }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [near, setNear] = useState<string | null>(null);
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
                    onClick={() => setChosen(chosen === group ? null : group)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setNear(group)}
                    onPointerLeave={() => setNear(null)}
                  >
                    <span className="k-katori-name">{sentence(group)}</span>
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
                      <button key={item} type="button" onClick={() => onPick(q)} className="k-chip k-chip--link"
                        aria-label={`${item}: show the dishes made with it`}>
                        {item}
                      </button>
                    ) : (
                      <span key={item} className="k-chip">{item}</span>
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
