---
{
  "title": "MCP architecture in practice: one tool call from start to finish",
  "summary": "Follow a single request through the model, host, client and server, including how a server asks for approval and what can go wrong.",
  "publishedAt": "2026-12-30T15:00:51.125Z",
  "tags": [
    "MCP",
    "Tool calling",
    "Architecture"
  ],
  "cover": {
    "alt": "A tool call as a sequence. The host lists the server's tools, the model chooses one, the host calls the server, the server returns a result, and the host passes that result to the model.",
    "boxes": [
      {
        "h": 48,
        "w": 150,
        "x": 30,
        "y": 24,
        "label": "Model",
        "style": "box"
      },
      {
        "h": 48,
        "w": 150,
        "x": 245,
        "y": 24,
        "label": "Host",
        "style": "strong"
      },
      {
        "h": 48,
        "w": 150,
        "x": 460,
        "y": 24,
        "label": "Server",
        "style": "box"
      },
      {
        "h": 20,
        "w": 176,
        "x": 340,
        "y": 94,
        "label": "tools/list",
        "style": "note"
      },
      {
        "h": 20,
        "w": 176,
        "x": 125,
        "y": 144,
        "label": "Chooses a tool",
        "style": "note"
      },
      {
        "h": 20,
        "w": 176,
        "x": 340,
        "y": 194,
        "label": "tools/call",
        "style": "note"
      },
      {
        "h": 20,
        "w": 176,
        "x": 340,
        "y": 244,
        "label": "Result",
        "style": "note"
      },
      {
        "h": 20,
        "w": 176,
        "x": 125,
        "y": 294,
        "label": "Result",
        "style": "note"
      }
    ],
    "lines": [
      {
        "d": "M105 72V336",
        "arrow": false
      },
      {
        "d": "M320 72V336",
        "arrow": false
      },
      {
        "d": "M535 72V336",
        "arrow": false
      },
      {
        "d": "M320 120H531",
        "arrow": true
      },
      {
        "d": "M105 170H316",
        "arrow": true
      },
      {
        "d": "M320 220H531",
        "arrow": true
      },
      {
        "d": "M535 270H324",
        "arrow": true
      },
      {
        "d": "M320 320H109",
        "arrow": true
      }
    ],
    "caption": "The model chooses, the host makes the call and the server does the work."
  }
}
---

Most explanations of MCP stop at a diagram of hosts, clients and servers. That tells you what the parts are, but not what they do when someone types a request. This post follows one request the whole way through: “Refund the shipping on order 4182.”

It is based on the [2026-07-28 version of the specification](https://modelcontextprotocol.io/specification/2026-07-28). If you want the parts and the reasons for them first, start with [the MCP architecture overview](/blogs/mcp-architecture).

## Definitions

```definitions
Tool call: A request to run one named function on an MCP server with specific arguments, sent using the tools/call method.
Tool definition: The name, description and input schema a server publishes for a tool. It is what the model reads when choosing.
Input schema: A JSON Schema that states which arguments a tool accepts and which are required.
Elicitation: A server asking the user for information or confirmation, through the client.
Multi round-trip request: A call the server answers by asking for more input, which the client then sends again with that input included.
```

## 1. The host finds out what is available

Before the model can use a tool, the host needs to know it exists. Its client sends `tools/list`, and the server returns a definition for each tool:

```json Part of a tools/list result
{
  "name": "refund_shipping",
  "description": "Refund the shipping fee on one order. Asks the user to confirm first.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "orderId": { "type": "string" }
    },
    "required": ["orderId"]
  }
}
```

The result also says how long it can be cached, so this doesn't have to happen on every message.

## 2. The model picks a tool

The host gives those definitions to the model along with the user's message. The model replies with a choice: run `refund_shipping` with `orderId` set to `4182`.

Nothing has run yet. The model has only described what it wants. The description did most of the work here, which is why vague ones cause wrong choices. “Handles refunds” leaves the model guessing. “Refund the shipping fee on one order” doesn't.

## 3. The client sends the call

The host checks that the call is allowed, then passes it to the client for that server. For a remote server, the call is a single HTTP POST:

```http Tool call over HTTP
POST /mcp HTTP/1.1
Content-Type: application/json
Accept: application/json, text/event-stream
Authorization: Bearer <token>
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: refund_shipping
```

The JSON-RPC body carries the arguments. The last three headers repeat details that are also in the body, so a gateway can route, limit or log calls by tool without opening it.

## 4. The server asks before acting

A refund moves money, so this server wants a person to confirm it. It answers with a result marked `input_required`, containing the question:

```diagram
{
  "alt": "The host calls the server. The server returns input_required. The host asks the user to approve the refund, the user says yes, and the host calls the server again with the answer. The server then returns the result.",
  "caption": "The server never holds the call open. It answers, and the client asks again.",
  "boxes": [
    { "label": "User", "x": 30, "y": 20, "w": 150, "h": 46 },
    { "label": "Host", "x": 245, "y": 20, "w": 150, "h": 46, "style": "strong" },
    { "label": "Server", "x": 460, "y": 20, "w": 150, "h": 46 },
    { "label": "tools/call", "x": 340, "y": 84, "w": 176, "h": 20, "style": "note" },
    { "label": "input_required", "x": 340, "y": 128, "w": 176, "h": 20, "style": "note" },
    { "label": "Approve refund?", "x": 125, "y": 172, "w": 176, "h": 20, "style": "note" },
    { "label": "Yes", "x": 125, "y": 216, "w": 176, "h": 20, "style": "note" },
    { "label": "tools/call + yes", "x": 340, "y": 260, "w": 176, "h": 20, "style": "note" },
    { "label": "Result", "x": 340, "y": 304, "w": 176, "h": 20, "style": "note" }
  ],
  "lines": [
    { "d": "M105 66V344", "arrow": false },
    { "d": "M320 66V344", "arrow": false },
    { "d": "M535 66V344", "arrow": false },
    { "d": "M320 110H531" },
    { "d": "M535 154H324" },
    { "d": "M320 198H109" },
    { "d": "M105 242H316" },
    { "d": "M320 286H531" },
    { "d": "M535 330H324" }
  ]
}
```

In earlier versions the server could send its own request to the client in the middle of a call. Now it ends the first exchange, and the client sends the call again with the user's answer attached.

The server can include a `requestState` value, which the client sends back untouched. It works like a coat check ticket: the server puts what it needs to continue in there, and any copy of the server can pick up the second call. Because it passes through the client, protect it against tampering and check it when it returns.

## 5. The result goes back to the model

The server makes the refund and returns the outcome:

```json Tool call result
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "resultType": "complete",
    "content": [
      { "type": "text", "text": "Refunded the shipping fee on order 4182." }
    ],
    "isError": false
  }
}
```

The host adds that text to the conversation, and the model writes a reply for the user. If the refund had failed, the server would set `isError` to true and say why, giving the model a chance to fix its arguments or explain the problem.

## Where each safeguard belongs

| Safeguard | Where it goes |
|---|---|
| Which tools the model can see | Host |
| Asking the user to approve | Host, and the server for risky actions |
| Checking who is calling | Server |
| Validating the arguments | Server |
| Limits on amounts and frequency | Server |

The model isn't in that table. Its judgement is useful, but it isn't a security control. A server should assume that any call could be wrong, including a well-formed one.

## What tends to go wrong

- **A lost response.** If the connection drops after the refund, the client can't tell whether it happened, and calling again could repeat it. Record each refund against the order and refuse a second one.
- **Unhelpful errors.** “Error 400” gives the model nothing to work with. “Order 4182 was already refunded” does.
- **Oversized results.** Everything returned takes up room in the model's context. Send the outcome, not the whole order record.
- **Trusting tool labels.** A server can mark a tool as read-only, but that is only a claim. Rely on it only for servers you trust.

## Where to start

Build one server with one read-only tool, and log every request and result. Once you can follow a harmless call through these five steps, add a tool that changes something, with a confirmation from the first day.
