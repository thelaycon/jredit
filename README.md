# jredit

Two website concepts for **jredit**, a lending-infrastructure startup in Kingston, Jamaica.

| Version | Path | Positioning |
| --- | --- | --- |
| v1 | `/` | Merchant-first. Plain-language site that sells instalment credit to shops, with a merchant page and developer docs. |
| v2 | `/v2/` | Product-led lender infrastructure in the shape of the Indicina model: **Originate**, **Decide**, **Instalments**, pricing, story and docs. |

Both are static HTML, CSS and vanilla JS — no build step, no dependencies.

The thesis in both is **model-oriented**: credit risk is computed by versioned scorecards on Jamaican repayment data (bureau, bank, wallet, remittance and merchant history), and every decision carries its score, reasons, inputs and model version. jredit supplies the models and the infrastructure; it is never the lender of record.

## Live site

- v1: <https://thelaycon.github.io/jredit/>
- v2: <https://thelaycon.github.io/jredit/v2/>

## Pages

**v1**
- `index.html` — homepage for shops and contractors
- `merchants.html` — merchant detail and the J$350,000 worked example
- `docs.html` — developer documentation (checkout, vouchers, settlements, lender APIs)

**v2**
- `v2/index.html` — platform homepage
- `v2/originate.html` — applications, KYC and disbursement
- `v2/decide.html` — bureau data, rules and scorecards
- `v2/instalments.html` — pay-later at the counter
- `v2/pricing.html` — plans and credit packs
- `v2/story.html` — mission and values
- Documentation is shared from `/docs.html`

## Run locally

```sh
python3 -m http.server 8899
```

Then open <http://localhost:8899/> for v1 and <http://localhost:8899/v2/> for v2.

## Notes

- All amounts are in Jamaican dollars (JMD).
- Sample dashboards, applications and pricing are illustrative; `hello@jredit.co` is a placeholder contact until the real inbox is live.
- Legal framing is deliberately cautious: jredit is infrastructure, never the lender of record. Merchant credit on a merchant's own goods is structured under the Third Schedule exemption, with a written opinion before launch.
- Market figures come from the research memo in `research/` (kept out of this repository).
