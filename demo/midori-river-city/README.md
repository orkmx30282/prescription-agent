# Midori River City: a second agentic website that uses this one

Live: https://orkmx30282.github.io/prescription-agent/

Midori River City does not exist, and its news is made up. Its website stands on another origin
(GitHub Pages) and gets real prescriptions from https://prescriptions-peace-of-mind.netlify.app,
always after asking the visitor:

- **With a button, no AI key:** it calls `get_prescription` through this site's action bridge and
  shows the text word for word.
- **With its AI assistant:** after the consent card, it loads this site's published network
  (`prescription_map`) and runs it in the visitor's browser, on the visitor's AI service. This site
  never receives the visitor's key.

It runs the organizers' browser runtime, unchanged except for the default models:
`google/gemma-4-31b-it` on Otari and `models/gemini-3.5-flash-lite` on Google AI Studio. These are the source files; the built site is the `gh-pages` branch:

    python3 build.py https://prescriptions-peace-of-mind.netlify.app <out folder> <agentic-web>/skills/agentify-website
