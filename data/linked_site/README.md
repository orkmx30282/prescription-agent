# Tests from another website

`2027-01-02.csv` lists 51 tries on the demonstration website, Midori River City
(https://orkmx30282.github.io/prescription-agent/), with real AI models: 32 with a paid one
(`google/gemma-4-31b-it` on Otari) and 19 with a free one (`models/gemini-3.5-flash-lite` on Google AI
Studio). Claude sent the worries in a browser, after the author connected each AI service.

| | Paid | Free |
|---|---|---|
| Worry in the knowledge base (six worries, repeated), after "Allow": the right prescription, word for word | 18 of 18 | 12 of 12 |
| ... of these, with a cause the visitor did not name | 2 | 3 |
| After "Decline": no prescription asked for, and no advice given | 8 of 8 | 3 of 3 |
| A question about the city's news: said first that the city is fictional | 4 of 4 | 2 of 2 |
| Worry not in the knowledge base (birds eat the fruit), after "Allow" | 0 of 2 | 0 of 2 |

- "Word for word": the text on the city's page, without spaces and line breaks, has the same SHA-256 as the
  prescription this site's code builds from the knowledge base.
- Worries not in the knowledge base came back as a short summary, or not at all. On this site, its code checks
  such a draft and draws it gate by gate (`show_prescription`); the bridge does not share that step.
- Before these tries the author tested an earlier version three times. Two replies failed after or instead of
  the consent card, and the assistant's instructions were corrected (#335, #336).
- The four buttons, which use no AI, were checked once each between the two public websites: all four matched.
