# Lite-BMD racks for GENLOCK

| File | Covers | Rear panel | Chains |
| --- | --- | --- | --- |
| `LITE-BMD-UHD.json` | LITE-BMD-UHD-1 to UHD-7 | 12 router IN / 12 router OUT, 4 REF OUT, 2 switcher IN / 2 OUT | 8 |
| `LITE-BMD-HD.json` | LITE-HD-1 to HD-4 | 12 IN / 16 OUT | 4 |

**Built into the live app** (claude.ai artifact, layer 2.1.0-data.25): PPU › Select PPU System, or **+ Add** › **Saved packages**. Pick the unit there and say whether CCU 5-8 travel; the files below are only needed elsewhere. To rebuild: download the live `app.js` and `production.js`, run `node tools/lite-bmd/patch-live.mjs <live dir> <out dir>` and publish both. It expects a live build without this patch; to change a setup already in the app, replace the data in `LITE_BMD`. `live-bays.mjs` makes the live app's engineering views and checks understand double-wide racks; this repo's older app does not, so the UHD file would show overlaps there. Bays are counted from the face a unit is mounted on: the rear gear sits behind the front left bay, which is the right of the rear view. The live build is ahead of `src/` and `artifact/` in this repo, which do not carry this.

**To upload a file:** open the show, **+ Add** (header) › **Import**, choose the `.json`, **Import into this show**. Import once per unit, then rename the rack. The `.csv` files are the port schedule to read or check against the rack; don't import them.

Ports are grouped as power, signal inputs, signal outputs, network, reference, and control/comms/camera. The schedule's Source column says where each came from. `CONFIRM ON RACK` means the model or connector is not documented; the app shows those devices as Unverified.

## To confirm on a rack

1. **UHD layout.** It imports as one double-wide 28 RU rack with a left and right bay (it travels as one, per the owner), from the two-bay UHD3 drawing: the only one with room for the 2 RU Constellation 8K (confirmed by the owner, as is the 40x40 router; the tech sheet says 80x). That drawing has no rear, so the power managers, switch, tally tray and patch panels are at the 28U drawing's rear positions, in the left bay (bay confirmed by the owner; heights are not). The owner confirmed that UHD-1 to UHD-7 are all two-bay. Confirm the rear heights. Two dark panels in the right bay (U12 and U1-2) are not identified and are left out.
2. **CCU 5-8 (UHD)** are in the right bay, per the owner, labelled "when needed": delete the ones a show does not carry, or their weight and 500 W each still count. Heights (U13-14, U6-11) are the free space in the drawing, not confirmed. AK-UCU600 is assumed for every CCU, from the Lite-BMD-HD1 order.
3. **Unracked on import:** the UHD system computer (inside the rack; model and position unknown) and the three HD HyperDecks (the drawing shows two).
4. **UHD BNC 32 panel:** one per system: 12 router in, 12 router out, 4 reference out, 2 switcher in, 2 switcher out (owner). Confirm the order on the panel and which router and switcher connectors they land on.
   There is no 48-way panel on UHD (owner), so the tech sheet's 24 IN / 24 OUT does not apply; U18-20 rear is left empty.
5. **UHD D-series 8 panel:** 2 network on etherCON; 2 audio in, 2 audio out and 2 comms on 3-pin XLR (owner). Confirm the order. **HD BNC 32 and D-series 8:** what they carry. On both builds, where house reference comes in.
6. **Power managers:** inlet, rating and outlet count. No feeds are assigned until then.
7. **Network switch:** model and uplinks (PoE confirmed for UHD; HD to confirm). **openGear frame:** card load and reference distribution.
8. **Router:** UHD is the 12G 40x40 (owner). Confirm 6G or 12G for HD.

No internal wiring is included, because none is documented.

Rebuild with `node tools/lite-bmd/build.mjs` after editing the port tables in that file.
