---
{
  "title": "MCP architecture: one protocol between AI apps and your tools",
  "summary": "How hosts, clients and servers fit together in the Model Context Protocol, what a request looks like and when it is worth using.",
  "publishedAt": "2026-12-30T00:00:00.000Z",
  "tags": [
    "MCP",
    "Architecture",
    "Integrations"
  ],
  "cover": {
    "alt": "Three AI applications on the left and three systems on the right, all connected through MCP in the middle.",
    "boxes": [
      {
        "h": 56,
        "w": 160,
        "x": 30,
        "y": 64,
        "label": "Chat app",
        "style": "box"
      },
      {
        "h": 56,
        "w": 160,
        "x": 30,
        "y": 152,
        "label": "Code editor",
        "style": "box"
      },
      {
        "h": 56,
        "w": 160,
        "x": 30,
        "y": 240,
        "label": "AI agent",
        "style": "box"
      },
      {
        "h": 272,
        "w": 100,
        "x": 270,
        "y": 44,
        "label": "MCP",
        "style": "strong"
      },
      {
        "h": 56,
        "w": 160,
        "x": 450,
        "y": 64,
        "label": "Database",
        "style": "box"
      },
      {
        "h": 56,
        "w": 160,
        "x": 450,
        "y": 152,
        "label": "Files",
        "style": "box"
      },
      {
        "h": 56,
        "w": 160,
        "x": 450,
        "y": 240,
        "label": "Issue tracker",
        "style": "box"
      }
    ],
    "lines": [
      {
        "d": "M190 92H450",
        "arrow": false
      },
      {
        "d": "M190 180H450",
        "arrow": false
      },
      {
        "d": "M190 268H450",
        "arrow": false
      }
    ],
    "caption": "Any AI app that speaks MCP can reach any system that has an MCP server."
  }
}
---

Say you have three AI apps and five systems they need to reach: a database, a file store, an issue tracker and so on. Without a shared standard, that can mean fifteen separate integrations, each with its own quirks. The Model Context Protocol, or MCP, turns it into eight pieces. Each app learns the protocol once, each system is wrapped once, and any app can talk to any system.

MCP is an open protocol, first released by Anthropic in November 2024. This post covers how its parts fit together, based on the [2026-07-28 version of the specification](https://modelcontextprotocol.io/specification/2026-07-28).

## Definitions

```definitions
MCP: The Model Context Protocol, an open standard for how AI applications connect to external data and tools.
Host: The AI application a person uses, such as Claude Code or VS Code. It talks to the model and manages one or more clients.
Client: The component inside the host that maintains the connection to one server.
Server: A program that provides context and actions to clients. It can run on your machine or remotely.
Tool: A function on the server that can be called to do something, such as create an issue or query orders.
Resource: Data on the server that the application can read, such as a file or a database schema.
Prompt: A reusable message template that the server provides for working with the model.
```

## How the parts connect

The host creates one client for each server it uses, so three servers means three clients:

```diagram
{"alt":"Three clients inside the host. Two connect over stdio to local filesystem and database servers, and one connects over HTTP to a remote issue tracker server.","caption":"One host, with a separate client for each server it connects to.","boxes":[{"label":"In the host","x":30,"y":24,"w":130,"h":32,"style":"plain"},{"label":"Separate servers","x":360,"y":24,"w":250,"h":32,"style":"plain"},{"label":"Client 1","x":30,"y":80,"w":130,"h":56},{"label":"Client 2","x":30,"y":168,"w":130,"h":56},{"label":"Client 3","x":30,"y":256,"w":130,"h":56},{"label":"Filesystem (local)","x":360,"y":80,"w":250,"h":56},{"label":"Database (local)","x":360,"y":168,"w":250,"h":56},{"label":"Issue tracker (remote)","x":360,"y":256,"w":250,"h":56},{"label":"stdio","x":220,"y":80,"w":80,"h":20,"style":"note"},{"label":"stdio","x":220,"y":168,"w":80,"h":20,"style":"note"},{"label":"HTTP","x":220,"y":256,"w":80,"h":20,"style":"note"}],"lines":[{"d":"M160 108H360","arrow":false},{"d":"M160 196H360","arrow":false},{"d":"M160 284H360","arrow":false}]}
```

The model isn't in that picture on purpose. It never contacts a server. It asks the host for a tool, and the host sends the request through the right client.

## What a server can offer

The three building blocks differ in who decides to use them. The model chooses when to call a tool, the application chooses which resources to load, and the user picks a prompt, often as a command.

Clients find out what is available by asking, using methods like `tools/list`. Add a tool to the server and connected apps can discover it without a new release.

## Two layers

The **data layer** defines what the messages say. They are JSON-RPC 2.0, so a tool call is a small JSON object with a method and its parameters:

```json Tool call request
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
```

The **transport layer** defines how those messages travel. There are two standard options:

- **stdio**, where the host starts the server as a local process and they exchange messages over standard input and output.
- **Streamable HTTP**, for remote servers that many people connect to. This is where authentication comes in, and OAuth is the recommended way to get tokens.

The messages have the same format either way, so a tool can start out on your laptop and move to a hosted server later.

## Every request stands alone

Many older tutorials describe a handshake that opens a session before anything else happens. The current version drops it. MCP is now stateless: each request carries its protocol version and client capabilities in the `_meta` field you can see above. A client that wants to know what a server supports can call `server/discover`.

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
