---
{
  "title": "ReAct architecture: how AI agents think, act and check",
  "summary": "The loop underneath most AI agents, explained with a worked example, the code to build it and the ways it tends to fail.",
  "publishedAt": "2026-12-30T00:00:00.000Z",
  "tags": [
    "AI agents",
    "ReAct",
    "Tool calling"
  ],
  "cover": {
    "alt": "The ReAct loop. A question leads to a thought. The thought leads to an action, the action to an observation, and the observation back to a new thought, until the thought leads to an answer.",
    "boxes": [
      {
        "h": 56,
        "w": 96,
        "x": 30,
        "y": 52,
        "label": "Question",
        "style": "plain"
      },
      {
        "h": 56,
        "w": 160,
        "x": 240,
        "y": 52,
        "label": "Thought",
        "style": "strong"
      },
      {
        "h": 56,
        "w": 96,
        "x": 514,
        "y": 52,
        "label": "Answer",
        "style": "plain"
      },
      {
        "h": 24,
        "w": 150,
        "x": 245,
        "y": 200,
        "label": "Repeat as needed",
        "style": "note"
      },
      {
        "h": 56,
        "w": 160,
        "x": 80,
        "y": 252,
        "label": "Observation",
        "style": "box"
      },
      {
        "h": 56,
        "w": 160,
        "x": 400,
        "y": 252,
        "label": "Action",
        "style": "box"
      }
    ],
    "lines": [
      {
        "d": "M140 80H236",
        "arrow": true
      },
      {
        "d": "M400 80H510",
        "arrow": true
      },
      {
        "d": "M360 108C360 180 480 170 480 248",
        "arrow": true
      },
      {
        "d": "M400 280H244",
        "arrow": true
      },
      {
        "d": "M160 252C160 180 280 180 280 112",
        "arrow": true
      }
    ],
    "caption": "The ReAct loop: the model thinks, acts and observes until it has enough to answer."
  }
}
---

A language model on its own can only answer from what it already knows. Ask it about an order placed this morning and it will either admit it can't see that order or make something up. ReAct is the pattern that fixes this, and it sits underneath most of the AI agents in use today.

The name is short for **reasoning and acting**. It has nothing to do with React, the UI library. It comes from a [2022 paper by Shunyu Yao and colleagues](https://arxiv.org/abs/2210.03629), which showed that a model does better when it alternates between thinking and using tools than when it does either one alone.

## Definitions

```definitions
ReAct: A pattern in which a language model alternates between written reasoning and tool use, feeding each result into its next step until it can answer.
Thought: Text the model generates to reason about the task: what it knows, what is missing and what to do next. It changes nothing outside the model.
Action: A request from the model to run a named tool with specific inputs, such as a search, a database query or an API call.
Observation: The result of that action, returned to the model as new input for its next thought.
Tool: A function your code makes available to the model, described by its name, purpose and inputs.
```

## The loop in practice

Here is a run for the question “Is order 4182 late, and what can we offer the customer?”

```steps
Thought: I need the promised delivery date and the current status.
Action: `get_order({ id: "4182" })`
Observation: `{ "promised": "12 May", "status": "in transit" }`
Thought: Today is 14 May, so it is two days late. What does the policy allow?
Action: `search_policy({ query: "late delivery" })`
Observation: `"Over 24 hours late: refund the shipping fee."`
Answer: Order 4182 is two days late. You can refund the shipping fee.
```

The second action depends on the first observation. A script written in advance would have to anticipate that.

## Why both halves matter

Reasoning without acting is a closed room. The model can build a tidy argument on a wrong fact, and nothing will correct it. Acting without reasoning has the opposite problem: the model fires off tool calls but loses track of why, and struggles to recover when one returns something unexpected.

Interleaving them lets each one check the other. Observations keep the reasoning tied to real data, and reasoning decides which observation is worth getting next.

## What it looks like in code

The original paper had the model write its thoughts and actions as plain text, which the program then parsed. Modern model APIs support tool calling directly, so the loop is now quite small. This version is simplified and not tied to a particular provider:

```js agent.js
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
```

The model never runs anything itself. It asks, and your code decides whether to do it. That boundary is where permissions, validation and logging belong.

## Where it goes wrong

- **It loops.** The model repeats a failing call with small variations. Set a step limit, and return error messages that say what to do differently.
- **The context fills up.** Every observation is sent back on the next step, so a tool that returns 500 rows costs you repeatedly. Return only the fields the model needs.
- **It trusts what it reads.** A web page or email can contain text written to look like instructions. Treat tool output as untrusted data.
- **It acts too freely.** Looking up an order is harmless. Refunding one is not. Ask a person to confirm anything that is hard to undo.

## When to use something simpler

Each trip around the loop is another model call, which adds cost and delay. If you already know the steps, write them as ordinary code and call the model only where you need it. ReAct is worth it when the next step depends on what the last one turned up: support questions, debugging, research, and anything else where you can't draw the flowchart beforehand.

A good way to start is with one loop, two or three well-described tools and a log of every step. Reading those logs will tell you what to fix next.
