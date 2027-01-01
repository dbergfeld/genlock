# Lite-BMD racks for GENLOCK

| File | Covers | Rear panel | Chains |
| --- | --- | --- | --- |
| `LITE-BMD-UHD.json` | LITE-BMD-UHD-1 to UHD-7 | 24 IN / 24 OUT | 8 |
| `LITE-BMD-HD.json` | LITE-HD-1 to HD-4 | 12 IN / 16 OUT | 4 |

**To upload:** open the show, **+ Add** (header) › **Import**, choose the `.json`, **Import into this show**. Import once per unit, then rename the rack. The `.csv` files are the port schedule to read or check against the rack; don't import them.

Ports are grouped as power, signal inputs, signal outputs, network, reference, and control/comms/camera. The schedule's Source column says where each came from. `CONFIRM ON RACK` means the model or connector is not documented; the app shows those devices as Unverified.

## To confirm on a rack

1. **UHD switcher position.** The tech sheet says Constellation 8K (2 RU); the 28U drawing has a 1 RU control panel. The switcher comes in unracked. The UHD router is the 40x40 as drawn (confirmed by the owner; the tech sheet says 80x). On both builds, confirm whether it is the 6G or 12G model.
2. **UHD CCU 5-8 and all HyperDecks** also come in unracked: the drawing shows four CCUs and two third-width decks.
3. **Power managers:** inlet, rating and outlet count. No feeds are assigned until then.
4. **Rear panel:** which positions are IN and OUT (numbering is assumed), what the BNC 32 and D-series 8 panels carry, and which connector is house reference in.
5. **Network switch:** model, PoE, uplinks. **openGear frame:** card load and reference distribution.
6. **CCU:** AK-UCU600 is assumed, from the Lite-BMD-HD1 order.

No internal wiring is included, because none is documented.

Rebuild with `node tools/lite-bmd/build.mjs` after editing the port tables in that file.
