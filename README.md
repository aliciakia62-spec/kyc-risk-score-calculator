# KYC risk scoring with a rules file (runs in your browser)

Keep your onboarding risk rules in data, get a score and the reasons behind it, and change the rules without touching code.

Risk scoring in onboarding usually starts as a pile of if statements, and the first question from compliance is why a particular applicant was flagged. Rules as data fix that: every rule has an id, a condition, points and a reason, and the result lists exactly which ones fired.

## Usage

Open `index.html` through any static server. ES modules do not load from `file://`, so from the repository folder:

```bash
cd kyc-risk-score-calculator
python -m http.server 8000
# then open http://localhost:8000
```

Everything runs in the browser and nothing is uploaded. To host it, publish the repo with GitHub Pages (Settings, Pages, deploy from the main branch).

## Example

The logic lives in `src/core.js` and has no DOM dependency, so you can import it into your own page or bundler too:

```js
import { scoreApplicant } from "./src/core.js";

const result = scoreApplicant(
  {
    "liveness_score": 0.42,
    "document": {
      "expired": false,
      "suspect": true
    },
    "country": "XX",
    "age": 19
  },
  [
    {
      "id": "low_liveness",
      "field": "liveness_score",
      "op": "lt",
      "value": 0.5,
      "points": 40,
      "reason": "liveness score below 0.5"
    },
    {
      "id": "doc_suspect",
      "field": "document.suspect",
      "op": "eq",
      "value": true,
      "points": 30,
      "reason": "document flagged by forensic check"
    },
    {
      "id": "young",
      "field": "age",
      "op": "lt",
      "value": 18,
      "points": 15,
      "reason": "under 18"
    }
  ],
);
console.log(result);
```

## How it works

- A rule names a field (dotted paths such as `document.expired` work), an operator, a value, the points to add and a human-readable reason.
- Operators: eq, ne, gt, gte, lt, lte, in, not_in, contains, exists, missing. A missing field only triggers `missing`, so incomplete data never fires a comparison by accident.
- Points can be negative, which makes it easy to lower the risk for a strong signal such as a passed liveness check.
- The total is mapped to a level through bands (low up to 29, medium up to 59 and high above, unless you pass your own).

## What it does not do

- The example rules and the numbers in them are illustrations. Calibrate them on your own data and with your compliance team.
- A score is a triage aid. Decisions about people need a process around them, and a human review path.

## Development

There are no test dependencies. Run `node --test`; the cases are data in `test/cases.json`, so adding one is a few lines of JSON.

## Going further

The signals that feed rules like these (liveness score, face match score, document checks) come from SDKs: FaceOnLive provides liveness detection, face recognition and ID document recognition.

[FaceOnLive](https://faceonlive.com) · [GitHub](https://github.com/FaceOnLive)

## License

MIT, see [LICENSE](LICENSE).
