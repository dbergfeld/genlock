# Trello shortcuts

GENLOCK links to the **GENLOCK Show Build** board (https://trello.com/b/c6OBa1V9/genlock-show-build).
GENLOCK stays the source of truth for the show configuration and technical records. Trello coordinates owners, decisions, follow-up and handoffs.

## Connection status: copy-draft mode

GENLOCK has **no Trello connection**. There is no server-side Trello API path in this app (it is a static site and a claude.ai artifact), so:

- GENLOCK never creates a Trello card. Every draft is copied and pasted into Trello by a person.
- No Trello key, token or OAuth secret exists in the code, browser storage or exported show files (unit test R08 checks the code).
- The dialog says "Copy-draft mode" every time it opens.

## Where the shortcuts are

| Place | What it does |
|---|---|
| GENLOCK menu → **Trello** | Open GENLOCK Show Build board · Open the relevant workflow card · Create Trello follow-up from this item… · Copy Trello card draft · Save as configuration recipe… · Link workflow cards… |
| Section bar (board icon beside Equipment) | Opens the Trello dialog for the page you are on: Screens, Racks, Cables/Signal, Venue, Truck pack, Show binder, Planning, Production pages |
| **Trello** button on every GENLOCK check | Home top issues and Next actions, each section's readiness strip, the binder's pending checks and publish review |

## Workflow cards

| Card | Pages and checks mapped to it |
|---|---|
| Show intake | Production scope, Show information, templates; planning checks about the show itself |
| Systems & equipment | Planning, Equipment, Shared resources, RentalWorks, Power, + Add to show, PM workspace |
| LED screens | Screens (all LED views), screen checks |
| Cameras, PPU & racks | Racks, PPU, servers, Rack builder, Patch panels, camera/switching/engineering departments |
| Signal & reference | Signal flow, connections, trace; checks naming reference, sync, genlock, formats, routing |
| Cables & looms | Cable schedule, worklist, Show cabling, Routing/looms/cases, labels; cable checks |
| Venue deployment | Venue |
| Truck pack | Truck pack, case contents |
| Crew release | Show binder, Readiness & release, Crew patch, Revisions |

A page that spans several cards (Home, Validation) maps to none: the board opens and you pick a card.

The board itself cannot be read by GENLOCK, so the card links are not built in. Until a card is linked (Trello → Link workflow cards, one paste per card, saved on that device), "Open the relevant workflow card" opens the board and names the card to pick.

## Drafts

A follow-up draft holds the card title (from the check), show name, current revision (latest issued engineering revision, else the binder version), discipline, status/severity, the GENLOCK record (kind, name and id), a GENLOCK link, a summary, the expected result and the evidence link. Nothing else from the show. Title and description can be edited before copying.

A configuration recipe draft (screen, rack, camera/PPU package, loom) lists only what GENLOCK holds. Values GENLOCK does not record say "not recorded in GENLOCK"; library specs marked estimated say so. Recipes never change the show and are not GENLOCK configurations.

GENLOCK record links use the app's own routes. Inside the claude.ai artifact they point at the published site (https://dbergfeld.github.io/genlock/) unless a base address was set for label QR codes in Exports & labels.

## Duplicates

After creating a card, paste its link into the draft dialog ("Created the card in Trello?"). GENLOCK keeps it on that device, per show and record, and warns before another draft for the same item.

## Keyboard

No new shortcut. GENLOCK has no central shortcut registry, so Trello actions are in the menu and on buttons. ⌘K, ⌘J and ⌘⇧E are unchanged (browser check TR9).

## Tests

`node --test test/trello.test.js` (R01–R08) and `npm run e2e:trello` (TR1–TR9, needs a local server on :8765).
