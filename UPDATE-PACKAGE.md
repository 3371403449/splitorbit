# SplitOrbit update package

This package is ready to upload to `https://github.com/3371403449/splitorbit`.

## Exact files to upload or replace

| Action | Path | Purpose |
| --- | --- | --- |
| Replace | `README.md` | Judge-facing problem, market, innovation, proof, quickstart, architecture, and limits. |
| Add or replace | `package.json` | Declares Node.js 18+, `npm test`, `npm run demo:testnet`, and the Stellar SDK dependency. |
| Add | `scripts/demo-testnet.mjs` | Reproducible Stellar testnet proof using generated ephemeral accounts, Friendbot, and Horizon. |
| Add or replace | `submission/dorahacks-submission.md` | Updated DoraHacks copy aligned to working product, innovation, market fit, and code quality scoring. |
| Add | `UPDATE-PACKAGE.md` | This upload manifest and suggested BUIDL edit text. |

The existing `index.html`, `core.mjs`, `test.mjs`, `LICENSE`, and `demo-video.mp4` do not need changes for this update. Do not upload `.env` files, secrets, `node_modules/`, or the local `video-build/` directory. A `package-lock.json` is optional and is not part of this package; judges can run `npm install` from `package.json`.

## Suggested commit message

```text
Update judge docs and add reproducible Stellar testnet demo
```

## DoraHacks BUIDL edit text

Replace the current short description with:

> SplitOrbit helps group-buy organizers coordinate a buyer coalition and settle a discount with a public Stellar payment trail. The organizer defines a target price, minimum buyer count, tiered discounts, deadline, and memo hash; buyers pay XLM directly to the organizer. SplitOrbit matches memo-bound testnet payments, unlocks the applicable tier, calculates each buyer's share with integer-stroop arithmetic, and exports an audit plus organizer-run refund checklist. It is a zero-server coordination and verification layer: no custody or automatic refund execution is claimed.

If the BUIDL page has room for an update note, append:

> Update: the repository now includes a reproducible `scripts/demo-testnet.mjs` flow, package commands, judge quickstart, real testnet transaction evidence, and clearer market, innovation, architecture, and product-limit documentation.

Keep the existing testnet evidence links and hashes on the BUIDL page. The repository version of the full submission is in `submission/dorahacks-submission.md`.
