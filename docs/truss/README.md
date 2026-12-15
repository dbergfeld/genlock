# F-type pre-rig truss

The pre-rig truss on Goosemas 2026 (Fuse order 374230, "24″×14″ Fuse Pre Rig Truss 8′") is the F-type style:
a 24″ × 14″ truss with a fixture track along its bottom that travels on its own rolling cart.
GENLOCK now draws it that way in the venue and truck pack 3D views, and packs it the way the crew does.

Source: Christie Lites, F Type (Track) Blk 7′10″ truss
<https://christielites.com/equipment/f-type-track-blk-7-10-truss/> and its horizontal load table (22.915.02).

| | Value | From |
|---|---|---|
| Section | 24″ wide × 14″ tall (2′-0″ × 1′-2″) | load table end view |
| Panel points | 7′-10″ | load table |
| Overall length | 8′ | product page |
| Travel height (on cart) | 45″ | product page |
| Travel weight (truss + cart) | 212 lb | product page |
| Truss with 4 carriages and pins | 130 lb | product page |
| Carriage rating | 175 lb each, 4 per section, 720 lb per 8′ section (horizontal) | product page |
| Cart footprint | 96″ × 30″ | 30″ is set so three go across a 100″ trailer and four do not (Christie lists the truss at 24″) |
| Stacking | 2 high, 3 across | Dave, 2026-12-15 |

## 8′ and 10′ sections

Both lengths are kept for use in any show (Dave, 2026-12-15). Goosemas uses 8′.

| Section | Cart | Weight | Notes |
|---|---|---|---|
| 8′ | 96″ × 30″ × 45″ | 212 lb | Christie F-type travel weight. Also the HOF MLT THREE 8′ kit (ProX XTH-MLT3KIT8FTFD, 108 lb per truss section) |
| 10′ | 120″ × 30″ × 45″ | 265 lb, estimated | HOF MLT THREE 10′ is 120″ long, 22″ × 12″ section; weight scaled from the 8′ |

- The section length is read from the name (8′, 8', 8 ft, 10-foot…), the section size from a "24″×14″" or "22″ x 12″" in the name (default 24 × 14).
- Truck import (`truss-import` hook): a quote line for pre-rig truss sections allocated to the truck comes in as one pre-rig cart per section at the right length. Pins, gates, grapples, adapters, bars and the carts themselves are not sections.

## What changed

- `src/production/truss.js`: spec, `isPreRig()`, the 3D models (`cart3D` for the truck, `venue3D` for the room) and `migrateFile()`.
- Hooks in `tools/apply-hooks.mjs`:
  - `truss-data`: the bundle's truck normaliser `ov()` runs `GLProd.hooks.trussData`, which moves pre-rig carts saved at the old estimate (100 × 30 × 40″, 700 lb) to the spec and the pre-rig venue truss from 1.2′ × 2′ to 2′ × 1.17′. Idempotent; nothing else is touched.
  - `truss-pack`: the auto-packer puts pre-rig carts in lengthwise only, so they pack three across and (with stacking on) two high.
  - `truss-venue3d`, `truss-truck3d`, `truss-eng3d`: pre-rig / F-type truss is drawn as the truss (and on its cart in the truck) instead of a generic box truss or an LED frame cart.
  - `truss-truck-note`: the truck view's notes say what the carts are drawn from.
  - `truss-goose-carts`, `truss-goose-venue`: a fresh Goosemas install builds the carts and the venue truss at the spec.
- A truss piece or case counts as pre-rig when its name or label says "pre-rig" or "F-type".

An existing show keeps its saved truck layout. Re-run the pack (Truck pack, Pack menu) on the truck that carries the truss to get the three-across layout.

Not drawn: the curve. The Goosemas upstage truss is curved with 15° and 10° gates; the venue view draws it straight across the screen, as before.
