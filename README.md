# SplitOrbit

SplitOrbit helps group-buy organizers coordinate a buyer coalition and settle the result with a public Stellar payment trail. An organizer publishes a total price, buyer threshold, coalition discount tiers, deadline, and memo hash. Buyers pay XLM directly to the organizer; the app determines whether a tier unlocked, calculates the equal share, and produces an auditable refund checklist.

## Problem and market

Group purchases can unlock a lower price, but the organizer still has to answer three practical questions: who paid for this specific coalition, did enough buyers join for the promised discount, and what does each person owe or receive back? A wallet history shows transfers without explaining the group-buy rules or refund arithmetic.

The first market is small group-buy organizers and the communities they coordinate: clubs, teams, local buying groups, and other coalitions negotiating a quantity or volume discount. Participants get a shared record they can inspect, while the organizer gets a repeatable settlement calculation. This repository makes no claims about users, revenue, partnerships, or adoption; it is a working testnet demonstration of the workflow.

## Innovation

SplitOrbit combines four pieces in one lightweight flow:

- **Buyer coalition and tiered unlock:** the organizer sets a minimum buyer count and discount tiers. The applicable tier is derived from unique qualifying buyers, so the discount rule is visible before settlement.
- **Memo-hash binding:** each payment carries a SHA-256 hash memo. Live mode matches that memo to the coalition, keeping unrelated payments out of the calculation while leaving the transaction trail publicly inspectable.
- **Auditable refunds:** duplicate transactions, wrong memos, overpayments, and failed thresholds are handled deterministically. The downloaded JSON audit contains the inputs, accepted payments, status, per-buyer amount, and organizer-run refund checklist.
- **Zero-server design:** the browser reads Stellar Horizon directly and the settlement logic is pure JavaScript. There is no account database, custody layer, or application server to trust for the calculation.

This is a coordination and verification layer. Buyers pay the organizer directly; SplitOrbit does not hold or move funds.

## Working proof

The browser UI works in deterministic offline mock mode by opening `index.html`. Live Horizon mode reads native XLM payment operations from Stellar testnet and resolves each transaction to verify its hash memo. `core.mjs` contains the settlement logic, and `test.mjs` exercises tier selection, threshold and deadline states, duplicate filtering, memo filtering, overpayments, and audit export.

A real testnet run on 2026-12-21 used the included demo flow (memo hash base64 `z5H51v6q/iKGy50AcOq/BH2gY1OrkhMUMzGd75pQGe0=`, SHA-256 of `splitorbit-demo`):

```text
Organizer: GCM72WSZ3V5STFPZFSFOEUMLQ6NFCUHZQMFJSPHN3ITEIDCPJCBOEXWH
Payment 1: 92ad2b1d84cae9f88c272bffb7bb25d061c46136561982f0b8a884ed309a74db
Payment 2: c5f85e27850205cf610aa0b66165edddd7e5bd0d5fcb77ae57abfb1070cddef0
Payment 3: bb07eb73c4cd5b0b1c67246854ecb1bf81e42a517ffdc029e6994804cb593001
```

Verify any hash at `https://horizon-testnet.stellar.org/transactions/<hash>` or in the [Stellar Expert testnet explorer](https://stellar.expert/explorer/testnet). Paste the organizer account and memo hash into Live Horizon mode to inspect the matching payments.

## Quickstart for judges

Requirements: Node.js 18 or newer for the optional demo script.

```sh
git clone https://github.com/3371403449/splitorbit.git
cd splitorbit
```

1. Open `index.html` directly in a browser. The default Offline mock mode needs no build step or network access.
2. Run the pure logic checks:

   ```sh
   node test.mjs
   ```

3. Install the Stellar SDK and reproduce fresh testnet transactions:

   ```sh
   npm install && node scripts/demo-testnet.mjs
   ```

   The script creates four temporary accounts, funds them with Friendbot, and submits three 1 XLM payments on testnet. It prints the memo hash, organizer public key, and transaction hashes. Secret keys remain in memory and are never printed. Set `SPLITORBIT_MEMO='your coalition id'` to hash a different coalition identifier.

To try Live Horizon mode, serve the directory and visit the local URL:

```sh
python3 -m http.server 8000
```

Then choose **Live Horizon**, enter the organizer account from the demo, and paste the **base64 memo hash** printed by the script (`z5H51v6q/iKGy50AcOq/BH2gY1OrkhMUMzGd75pQGe0=`). Offline mock mode uses the text `splitorbit-demo` as its deterministic fixture. Live mode is read-only.

## Architecture

- `index.html` — self-contained browser UI, offline mock mode, Live Horizon reads, settlement display, and JSON download.
- `core.mjs` — dependency-free settlement functions using integer stroops for exact amount and refund arithmetic.
- `scripts/demo-testnet.mjs` — Node.js testnet proof using `@stellar/stellar-sdk`, Friendbot, and Horizon. It has hardcoded testnet endpoints and generated ephemeral keypairs.
- `test.mjs` — Node.js built-in assertion checks for the core settlement paths.
- `submission/dorahacks-submission.md` — judge-facing project description and evidence.

## Honest limits

SplitOrbit does not hold funds, enforce a purchase, authenticate participants, or issue refunds. Refunds are an organizer-generated checklist, so an organizer could refuse to complete the purchase or refunds. There is no smart contract or escrow in this version. Stellar testnet XLM has no monetary value.

Live mode queries up to the first 200 payment operations for the selected account and resolves their transactions individually. Horizon or Friendbot can be unavailable, rate limited, or blocked by browser/network policy. Live mode does not sign or submit transactions. The included script is intentionally testnet-only and requires outbound network access.

The only runtime dependency is `@stellar/stellar-sdk` for the optional Node demo. The UI and settlement logic have no npm dependencies. Using the established SDK for transaction XDR and Ed25519 signing keeps the demo easier to audit than hand-writing those formats.

## License

MIT. See [LICENSE](LICENSE).
