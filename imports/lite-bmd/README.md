# Lite-BMD racks for GENLOCK

| File | Covers | Rear panel | Chains |
| --- | --- | --- | --- |
| `LITE-BMD-UHD.json` | LITE-BMD-UHD-1 to UHD-7 | 24 IN / 24 OUT | 8 |
| `LITE-BMD-HD.json` | LITE-HD-1 to HD-4 | 12 IN / 16 OUT | 4 |

**To upload:** open the show, **+ Add** (header) › **Import**, choose the `.json`, **Import into this show**. Import once per unit, then rename the rack. The `.csv` files are the port schedule to read or check against the rack; don't import them.

Ports are grouped as power, signal inputs, signal outputs, network, reference, and control/comms/camera. The schedule's Source column says where each came from. `CONFIRM ON RACK` means the model or connector is not documented; the app shows those devices as Unverified.

## To confirm on a rack

1. **UHD layout.** It imports as two 28 RU racks, left and right bay, from the two-bay UHD3 drawing: the only one with room for the 2 RU Constellation 8K (confirmed by the owner, as is the 40x40 router; the tech sheet says 80x). That drawing has no rear, so the power managers, switch, tally tray and patch panels are at the 28U drawing's rear positions, in the left bay (bay confirmed by the owner; heights are not). The owner confirmed that UHD-1 to UHD-7 are all two-bay. Confirm the rear heights. Two dark panels in the right bay (U12 and U1-2) are not identified and are left out.
2. **Unracked on import:** UHD CCU 5-8 (neither drawing shows them) and the three HD HyperDecks (the drawing shows two). On both builds, confirm whether the router is the 6G or 12G model.
3. **Power managers:** inlet, rating and outlet count. No feeds are assigned until then.
4. **Rear panel:** which positions are IN and OUT (numbering is assumed), what the BNC 32 and D-series 8 panels carry, and which connector is house reference in.
5. **Network switch:** model, PoE, uplinks. **openGear frame:** card load and reference distribution.
6. **CCU:** AK-UCU600 is assumed, from the Lite-BMD-HD1 order.

No internal wiring is included, because none is documented.

Rebuild with `node tools/lite-bmd/build.mjs` after editing the port tables in that file.
