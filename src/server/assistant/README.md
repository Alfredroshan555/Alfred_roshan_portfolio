# Chat assistant

Answers visitors' questions about Alfred, from the resume, the site and the
published blog posts. A LangChain agent searches that knowledge, then writes the
answer with Google Gemini.

```text
Learning:  resume, site text, published posts → passages → embeddings → Neon
Answering: chat panel → POST /api/chat → limits → agent ⇄ search_knowledge → streamed text
```

## How the code is split

| File | Its one job |
|---|---|
| `resume.ts` | The resume as text. **Change it when the PDF changes** |
| `sources.ts` | Turns the resume, site and posts into passages |
| `knowledge.ts` | Searches, and keeps what is stored up to date |
| `sql-knowledge.ts`, `database.ts` | The queries, and the tables |
| `instructions.ts` | How the assistant should behave |
| `agent.ts` | The LangChain agent and its search tool |
| `usage-limit.ts` | 30 messages an hour per visitor, 500 a day in total |
| `chat-api.ts` | Checks a request and streams the answer |
| `gemini.ts` | The models. The only file that knows the provider |
| `container.ts` | Puts it all together. The only file that knows the environment |

## Setting it up

1. Create a key in [Google AI Studio](https://aistudio.google.com/apikey), and add it
   to `.env` as `GOOGLE_API_KEY`.
2. Run `npm run knowledge:index`. The first run creates the tables.
3. In Netlify, add `GOOGLE_API_KEY` for Builds and Functions, then deploy.

On Gemini's free tier, Google may use what visitors type to improve its products.
On the paid tier it does not.

## Keeping it up to date

- **Posts:** publishing teaches the assistant a post, and unpublishing removes it.
  Drafts are never included.
- **Resume and site text:** updated by each production deploy, or by running
  `npm run knowledge:index`. Only what changed is sent to Gemini.
- `npm run dev` shares the live site's database, and so its knowledge and daily limit.

Conversations are not stored. The daily counts keep a scrambled form of each
visitor's address for a few days.
