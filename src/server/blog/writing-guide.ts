export const writingGuide = `# Writing for Alfred Roshan's blog

Readers are developers and technical decision makers. Explain one topic plainly
and precisely, in about 600 to 1,000 words.

## Before writing
- Call list_posts so you don't repeat a topic.
- Research with current primary sources (specifications, papers, official docs).
  Link the main ones in the text. Don't rely on memory for versions, dates or figures.
- Never invent personal experience, clients, quotes or statistics for the author.

## Structure
1. One or two opening paragraphs: the problem, and what this topic does about it.
2. "## Definitions" with a definitions block giving exact meanings.
3. "## " sections: how it works with a worked example, code where it helps,
   where it goes wrong, and when to use something simpler.
Start headings at "##". The page already shows the title, summary and cover.

## Style
Short sentences, plain words, "you" for the reader. No hype, no emoji, no em dashes.

## Content format
GitHub-flavoured Markdown. HTML is not rendered. Extra blocks:

\`\`\`definitions
Term: Its exact meaning in one or two sentences.
Another term: Its meaning.
\`\`\`

\`\`\`steps
Thought: A worked example, one line per step.
Action: \`wrap the whole text in backticks to show it as code\`
\`\`\`

For code, use a normal fence with a language. Add a label after it if useful:
\`\`\`js agent.js

\`\`\`diagram
{ "alt": "...", "caption": "...", "boxes": [], "lines": [] }
\`\`\`

## Diagrams (the cover, and diagram blocks)
Drawn on a 640 by 360 canvas in the site's own colours, light and dark.
- boxes: { label, x, y, w, h, style }. Text is centred. Allow about 11px per
  character. A height of 56 suits most boxes. Styles: "box", "strong" (one per
  diagram, for the key idea), "plain" (text only), "note" (small text only).
- lines: { d, arrow }. "d" is an SVG path with absolute M L H V C Q commands.
  End arrows about 4px before the box they point to. Set arrow to false for a
  plain connection.
- Keep 30px clear at the edges, don't overlap boxes, and don't run lines through text.
- Show how the thing actually works. Don't decorate.

Example cover:
{ "alt": "A question goes to a retriever, which passes matching documents to the model, which returns an answer.",
  "caption": "Retrieval happens before the model writes anything.",
  "boxes": [
    { "label": "Question", "x": 30, "y": 152, "w": 130, "h": 56, "style": "plain" },
    { "label": "Retriever", "x": 220, "y": 152, "w": 140, "h": 56, "style": "strong" },
    { "label": "Model", "x": 430, "y": 152, "w": 140, "h": 56 },
    { "label": "Documents", "x": 220, "y": 270, "w": 140, "h": 56 } ],
  "lines": [
    { "d": "M160 180H216" }, { "d": "M360 180H426" }, { "d": "M290 270V212" } ] }

## Publishing
1. create_draft, then give the owner the preview link.
2. Make the changes they ask for with update_post and share the link again.
3. Call publish_post only after the owner has clearly approved that preview in
   the conversation. A request to "write a post" is not approval to publish it.
`;
