"use client";

import Image, { type StaticImageData } from "next/image";
import { useState, type ReactNode } from "react";
import { icons } from "./parts";

type Row = { name: string; role: string; use: string; text: string; detail: string };
type Pack = { title: string; text: string; alt: string };

/**
 * The ORZETA range: packaging tabs on top, one row per signature below. One row is open at a
 * time; the tabs change the bottle photo, the formats and the packaging note in the open row.
 * A tab without its own photo (glass) shows each signature's bottle.
 */
export function RangeAccordion({
  rows,
  images,
  tabs,
  formats,
  packs,
  packImages,
  useLabel,
  formatsLabel,
  heading,
  button,
}: {
  rows: Row[];
  images: StaticImageData[];
  tabs: string[];
  formats: string[];
  packs: Pack[];
  packImages: (StaticImageData | null)[];
  useLabel: string;
  formatsLabel: string;
  heading: ReactNode;
  button: ReactNode;
}) {
  const [open, setOpen] = useState(0);
  const [tab, setTab] = useState(0);
  const stages = ["ld-stage-sun", "ld-stage-grove", "ld-stage-organic"];

  return (
    <>
      <div className="ld-head" data-rv-group>
        {heading}
        <div className="ld-head-side" data-rv>
          <div className="ld-tabs" role="tablist">
            {tabs.map((label, i) => (
              <button key={label} type="button" role="tab" aria-selected={i === tab} onClick={() => setTab(i)}>
                {label}
              </button>
            ))}
          </div>
          {button}
        </div>
      </div>

      <ul className="ld-rows" data-rv-group>
        {rows.map((row, i) => {
          const isOpen = i === open;
          return (
            <li key={row.name} data-rv data-open={isOpen ? "" : undefined}>
              <button type="button" className="ld-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}>
                <span className="ld-row-name">{row.name}</span>
                <span>{row.role}</span>
                <span>{row.use}</span>
                <i aria-hidden="true">→</i>
              </button>
              <div className="ld-row-body">
                <div>
                  <div className="ld-row-inner">
                    <div className={`ld-row-photo ${packImages[tab] ? `ld-stage-pack-${tab}` : stages[i]}`}>
                      {packImages[tab] ? (
                        <Image key={tab} src={packImages[tab]} alt={packs[tab]?.alt ?? ""} sizes="(max-width: 900px) 60vw, 320px" className="ld-pack-photo" />
                      ) : (
                        <Image key={tab} src={images[i]} alt="" sizes="160px" />
                      )}
                      <span className="ld-pack-chip">{packs[tab]?.title ?? tabs[tab]}</span>
                    </div>
                    <div className="ld-row-copy">
                      <p>{row.text}</p>
                      <dl>
                        <div>
                          <dt>
                            <i>{icons.leaf}</i>
                            {useLabel}
                          </dt>
                          <dd>{row.detail}</dd>
                        </div>
                        <div>
                          <dt>
                            <i>{icons.check}</i>
                            {formatsLabel} · {tabs[tab]}
                          </dt>
                          <dd>{formats[tab]}</dd>
                        </div>
                      </dl>
                      {packs[tab] && <p key={tab} className="ld-pack-note">{packs[tab].text}</p>}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
