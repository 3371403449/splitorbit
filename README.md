# SplitOrbit

SplitOrbit is a small, zero-server group-buy settlement tool for Stellar. An organizer publishes a coalition with a total price, a buyer threshold, discount tiers, a deadline, and a memo hash. Buyers pay XLM to the organizer with that memo. Horizon supplies the public payment trail; SplitOrbit determines whether the threshold unlocked, calculates each buyer's share, and exports an audit JSON plus a refund checklist.

The project is aimed at organizers of group purchases and buyers who want a shared, inspectable record of who paid. It is a demonstration for Stellar testnet, not an escrow service.

## Run it

The UI needs no build step. Open `index.html` directly in a browser for offline mock mode, or serve this directory with any static server and choose **Live Horizon**. For example:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. The default mock data is deterministic and needs no network. Live mode queries `https://horizon-testnet.stellar.org`, reads native XLM payment operations, then loads each transaction to verify its hash memo.

Run the pure logic tests with one command:

```sh
node test.mjs
```

## Real testnet demo

The demo creates four temporary keypairs, funds them through Friendbot, and submits three real 1 XLM payments to the temporary organizer. Every payment contains a SHA-256 memo hash. Install the one optional SDK used for Stellar transaction XDR and signing, then run:

```sh
npm install && node scripts/demo-testnet.mjs
```

The script prints the memo in hex and base64, the organizer public key, and each submitted transaction hash. It never fabricates hashes. Paste the printed organizer account into Live Horizon mode. To use a different memo, set `SPLITORBIT_MEMO='your coalition id'` before running the script. Friendbot and Horizon availability can vary, and the script needs outbound network access.

## Testnet evidence

Real testnet run on 2026-12-21 (memo hash base64 `z5H51v6q/iKGy50AcOq/BH2gY1OrkhMUMzGd75pQGe0=`, SHA-256 of `splitorbit-demo`):

```text
Organizer: GCM72WSZ3V5STFPZFSFOEUMLQ6NFCUHZQMFJSPHN3ITEIDCPJCBOEXWH
Payment 1: 92ad2b1d84cae9f88c272bffb7bb25d061c46136561982f0b8a884ed309a74db
Payment 2: c5f85e27850205cf610aa0b66165edddd7e5bd0d5fcb77ae57abfb1070cddef0
Payment 3: bb07eb73c4cd5b0b1c67246854ecb1bf81e42a517ffdc029e6994804cb593001
```

Verify any hash at https://horizon-testnet.stellar.org/transactions/<hash> or stellar.expert testnet explorer. In Live Horizon mode, query the organizer account above with the memo hash base64 value to see the coalition unlock.

## Design and limits

`core.mjs` is pure JavaScript and uses integer stroops internally. It implements tier selection, threshold and deadline state, equal per-buyer settlement, overpayment refunds, full refunds before unlock, duplicate transaction filtering, memo filtering, and audit JSON export. `test.mjs` covers these paths.

The browser file is intentionally self contained so it works from `file://` in offline mock mode. Live mode is read-only: it does not sign or submit transactions, and browsers may block Horizon requests under restrictive extensions or networks. Horizon payment history is paginated; this demo reads the first 200 operations and resolves their transaction memos individually.

The only runtime dependency is `@stellar/stellar-sdk` for the optional Node demo. Hand-writing Stellar transaction XDR and secure Ed25519 signing would make the demo much harder to audit and easier to get subtly wrong, so the established SDK is the safer tradeoff. The settlement logic and UI have no npm dependencies.

SplitOrbit does not hold funds, enforce a purchase, or issue refunds. Refunds are an organizer-generated checklist. There is no smart contract, escrow, authentication, server, or protection against an organizer refusing to execute the list. Stellar testnet XLM has no monetary value.

## License

MIT. See [LICENSE](LICENSE).
