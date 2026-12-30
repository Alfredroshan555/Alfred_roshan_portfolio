// The posts the blog started with. They are added once, when the database is
// first set up. After that, edit them through the MCP tools like any other.
const react = `A language model on its own can only answer from what it already knows. Ask it about an order placed this morning and it will either admit it can't see that order or make something up. ReAct is the pattern that fixes this, and it sits underneath most of the AI agents in use today.

The name is short for **reasoning and acting**. It has nothing to do with React, the UI library. It comes from a [2022 paper by Shunyu Yao and colleagues](https://arxiv.org/abs/2210.03629), which showed that a model does better when it alternates between thinking and using tools than when it does either one alone.

## Definitions

\`\`\`definitions
ReAct: A pattern in which a language model alternates between written reasoning and tool use, feeding each result into its next step until it can answer.
Thought: Text the model generates to reason about the task: what it knows, what is missing and what to do next. It changes nothing outside the model.
Action: A request from the model to run a named tool with specific inputs, such as a search, a database query or an API call.
Observation: The result of that action, returned to the model as new input for its next thought.
Tool: A function your code makes available to the model, described by its name, purpose and inputs.
\`\`\`

## The loop in practice

Here is a run for the question “Is order 4182 late, and what can we offer the customer?”

\`\`\`steps
Thought: I need the promised delivery date and the current status.
Action: \`get_order({ id: "4182" })\`
Observation: \`{ "promised": "12 May", "status": "in transit" }\`
Thought: Today is 14 May, so it is two days late. What does the policy allow?
Action: \`search_policy({ query: "late delivery" })\`
Observation: \`"Over 24 hours late: refund the shipping fee."\`
Answer: Order 4182 is two days late. You can refund the shipping fee.
\`\`\`

The second action depends on the first observation. A script written in advance would have to anticipate that.

## Why both halves matter

Reasoning without acting is a closed room. The model can build a tidy argument on a wrong fact, and nothing will correct it. Acting without reasoning has the opposite problem: the model fires off tool calls but loses track of why, and struggles to recover when one returns something unexpected.

Interleaving them lets each one check the other. Observations keep the reasoning tied to real data, and reasoning decides which observation is worth getting next.

## What it looks like in code

The original paper had the model write its thoughts and actions as plain text, which the program then parsed. Modern model APIs support tool calling directly, so the loop is now quite small. This version is simplified and not tied to a particular provider:

\`\`\`js agent.js
async function runAgent(question, { model, tools, maxSteps = 8 }) {
  const messages = [{ role: "user", content: question }];

  for (let step = 0; step < maxSteps; step++) {
    const reply = await model.generate({ messages, tools });
    messages.push(reply.message);

    // No tool requested: the model has its answer.
    if (reply.toolCalls.length === 0) return reply.text;

    for (const call of reply.toolCalls) {
      const result = await runTool(tools, call); // returns errors as text
      messages.push({ role: "tool", callId: call.id, content: result });
    }
  }

  throw new Error("Stopped: step limit reached");
}
\`\`\`

The model never runs anything itself. It asks, and your code decides whether to do it. That boundary is where permissions, validation and logging belong.

## Where it goes wrong

- **It loops.** The model repeats a failing call with small variations. Set a step limit, and return error messages that say what to do differently.
- **The context fills up.** Every observation is sent back on the next step, so a tool that returns 500 rows costs you repeatedly. Return only the fields the model needs.
- **It trusts what it reads.** A web page or email can contain text written to look like instructions. Treat tool output as untrusted data.
- **It acts too freely.** Looking up an order is harmless. Refunding one is not. Ask a person to confirm anything that is hard to undo.

## When to use something simpler

Each trip around the loop is another model call, which adds cost and delay. If you already know the steps, write them as ordinary code and call the model only where you need it. ReAct is worth it when the next step depends on what the last one turned up: support questions, debugging, research, and anything else where you can't draw the flowchart beforehand.

A good way to start is with one loop, two or three well-described tools and a log of every step. Reading those logs will tell you what to fix next.
`;

const mcpDiagram = JSON.stringify({
  alt: "Three clients inside the host. Two connect over stdio to local filesystem and database servers, and one connects over HTTP to a remote issue tracker server.",
  caption: "One host, with a separate client for each server it connects to.",
  boxes: [
    { label: "In the host", x: 30, y: 24, w: 130, h: 32, style: "plain" },
    { label: "Separate servers", x: 360, y: 24, w: 250, h: 32, style: "plain" },
    { label: "Client 1", x: 30, y: 80, w: 130, h: 56 },
    { label: "Client 2", x: 30, y: 168, w: 130, h: 56 },
    { label: "Client 3", x: 30, y: 256, w: 130, h: 56 },
    { label: "Filesystem (local)", x: 360, y: 80, w: 250, h: 56 },
    { label: "Database (local)", x: 360, y: 168, w: 250, h: 56 },
    { label: "Issue tracker (remote)", x: 360, y: 256, w: 250, h: 56 },
    { label: "stdio", x: 220, y: 80, w: 80, h: 20, style: "note" },
    { label: "stdio", x: 220, y: 168, w: 80, h: 20, style: "note" },
    { label: "HTTP", x: 220, y: 256, w: 80, h: 20, style: "note" },
  ],
  lines: [
    { d: "M160 108H360", arrow: false },
    { d: "M160 196H360", arrow: false },
    { d: "M160 284H360", arrow: false },
  ],
});

const mcp = `Say you have three AI apps and five systems they need to reach: a database, a file store, an issue tracker and so on. Without a shared standard, that can mean fifteen separate integrations, each with its own quirks. The Model Context Protocol, or MCP, turns it into eight pieces. Each app learns the protocol once, each system is wrapped once, and any app can talk to any system.

MCP is an open protocol, first released by Anthropic in November 2024. This post covers how its parts fit together, based on the [2026-07-28 version of the specification](https://modelcontextprotocol.io/specification/2026-07-28).

## Definitions

\`\`\`definitions
MCP: The Model Context Protocol, an open standard for how AI applications connect to external data and tools.
Host: The AI application a person uses, such as Claude Code or VS Code. It talks to the model and manages one or more clients.
Client: The component inside the host that maintains the connection to one server.
Server: A program that provides context and actions to clients. It can run on your machine or remotely.
Tool: A function on the server that can be called to do something, such as create an issue or query orders.
Resource: Data on the server that the application can read, such as a file or a database schema.
Prompt: A reusable message template that the server provides for working with the model.
\`\`\`

## How the parts connect

The host creates one client for each server it uses, so three servers means three clients:

\`\`\`diagram
${mcpDiagram}
\`\`\`

The model isn't in that picture on purpose. It never contacts a server. It asks the host for a tool, and the host sends the request through the right client.

## What a server can offer

The three building blocks differ in who decides to use them. The model chooses when to call a tool, the application chooses which resources to load, and the user picks a prompt, often as a command.

Clients find out what is available by asking, using methods like \`tools/list\`. Add a tool to the server and connected apps can discover it without a new release.

## Two layers

The **data layer** defines what the messages say. They are JSON-RPC 2.0, so a tool call is a small JSON object with a method and its parameters:

\`\`\`json Tool call request
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "get_order",
    "arguments": { "id": "4182" },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "support-app",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
}
\`\`\`

The **transport layer** defines how those messages travel. There are two standard options:

- **stdio**, where the host starts the server as a local process and they exchange messages over standard input and output.
- **Streamable HTTP**, for remote servers that many people connect to. This is where authentication comes in, and OAuth is the recommended way to get tokens.

The messages have the same format either way, so a tool can start out on your laptop and move to a hosted server later.

## Every request stands alone

Many older tutorials describe a handshake that opens a session before anything else happens. The current version drops it. MCP is now stateless: each request carries its protocol version and client capabilities in the \`_meta\` field you can see above. A client that wants to know what a server supports can call \`server/discover\`.

For remote servers this is a practical win. Any instance can handle any request, so you can run several behind a load balancer without tying each user to one of them.

## Security is still your job

MCP standardises the connection. It doesn't make a server trustworthy. A local server runs with your permissions, and text returned by any server ends up in front of the model.

- Install servers only from sources you trust.
- Give each one the narrowest access that still works.
- Ask the user before running tools that change or delete things.
- Validate inputs on the server, as you would for any public API.

## Do you need it?

If one app calls one internal API, a plain function is simpler. MCP starts to pay off when several AI apps need the same system, or when you want other people's apps to be able to use yours.

It also works well alongside the ReAct loop. ReAct decides which tool to use next, and MCP is a standard way to plug those tools in.
`;

const rows = [64, 152, 240];

export const seedPosts = [
  {
    slug: "react-architecture",
    publishedAt: "2026-12-30T00:00:00Z",
    title: "ReAct architecture: how AI agents think, act and check",
    summary:
      "The loop underneath most AI agents, explained with a worked example, the code to build it and the ways it tends to fail.",
    tags: ["AI agents", "ReAct", "Tool calling"],
    cover: {
      alt: "The ReAct loop. A question leads to a thought. The thought leads to an action, the action to an observation, and the observation back to a new thought, until the thought leads to an answer.",
      caption:
        "The ReAct loop: the model thinks, acts and observes until it has enough to answer.",
      boxes: [
        { label: "Question", x: 30, y: 52, w: 96, h: 56, style: "plain" },
        { label: "Thought", x: 240, y: 52, w: 160, h: 56, style: "strong" },
        { label: "Answer", x: 514, y: 52, w: 96, h: 56, style: "plain" },
        { label: "Repeat as needed", x: 245, y: 200, w: 150, h: 24, style: "note" },
        { label: "Observation", x: 80, y: 252, w: 160, h: 56, style: "box" },
        { label: "Action", x: 400, y: 252, w: 160, h: 56, style: "box" },
      ],
      lines: [
        { d: "M140 80H236", arrow: true },
        { d: "M400 80H510", arrow: true },
        { d: "M360 108C360 180 480 170 480 248", arrow: true },
        { d: "M400 280H244", arrow: true },
        { d: "M160 252C160 180 280 180 280 112", arrow: true },
      ],
    },
    content: react,
  },
  {
    slug: "mcp-architecture",
    publishedAt: "2026-12-30T00:00:00Z",
    title: "MCP architecture: one protocol between AI apps and your tools",
    summary:
      "How hosts, clients and servers fit together in the Model Context Protocol, what a request looks like and when it is worth using.",
    tags: ["MCP", "Architecture", "Integrations"],
    cover: {
      alt: "Three AI applications on the left and three systems on the right, all connected through MCP in the middle.",
      caption:
        "Any AI app that speaks MCP can reach any system that has an MCP server.",
      boxes: [
        ...["Chat app", "Code editor", "AI agent"].map((label, i) => ({
          label, x: 30, y: rows[i], w: 160, h: 56, style: "box",
        })),
        { label: "MCP", x: 270, y: 44, w: 100, h: 272, style: "strong" },
        ...["Database", "Files", "Issue tracker"].map((label, i) => ({
          label, x: 450, y: rows[i], w: 160, h: 56, style: "box",
        })),
      ],
      lines: rows.map((y) => ({ d: `M190 ${y + 28}H450`, arrow: false })),
    },
    content: mcp,
  },
];
