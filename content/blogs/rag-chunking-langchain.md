---
{
  "title": "Chunking in RAG: how LangChain splits your documents",
  "summary": "How text splitters decide what a RAG system can find, with real LangChain output for chunk size, overlap, sentences and headings.",
  "publishedAt": "2026-12-30T15:41:22.732Z",
  "tags": [
    "RAG",
    "LangChain",
    "Chunking"
  ],
  "cover": {
    "alt": "A document goes into a splitter, which cuts it into three chunks. All three chunks go into a search index.",
    "boxes": [
      {
        "h": 56,
        "w": 130,
        "x": 30,
        "y": 152,
        "label": "Document",
        "style": "box"
      },
      {
        "h": 56,
        "w": 130,
        "x": 210,
        "y": 152,
        "label": "Splitter",
        "style": "strong"
      },
      {
        "h": 56,
        "w": 100,
        "x": 390,
        "y": 50,
        "label": "Chunk 1",
        "style": "box"
      },
      {
        "h": 56,
        "w": 100,
        "x": 390,
        "y": 152,
        "label": "Chunk 2",
        "style": "box"
      },
      {
        "h": 56,
        "w": 100,
        "x": 390,
        "y": 254,
        "label": "Chunk 3",
        "style": "box"
      },
      {
        "h": 56,
        "w": 80,
        "x": 530,
        "y": 152,
        "label": "Index",
        "style": "box"
      }
    ],
    "lines": [
      {
        "d": "M160 180H206",
        "arrow": true
      },
      {
        "d": "M340 180H386",
        "arrow": true
      },
      {
        "d": "M340 180H365V78H386",
        "arrow": true
      },
      {
        "d": "M340 180H365V282H386",
        "arrow": true
      },
      {
        "d": "M490 180H526",
        "arrow": true
      },
      {
        "d": "M490 78H570V148",
        "arrow": true
      },
      {
        "d": "M490 282H570V212",
        "arrow": true
      }
    ],
    "caption": "The splitter decides what the search can find."
  }
}
---

A retrieval-augmented generation (RAG) system answers questions by finding relevant text and giving it to a model. It rarely searches whole documents. It searches chunks: smaller pieces cut from those documents in advance.

Where you cut matters. If a rule and its exception land in different chunks, the search may find one and miss the other, and the model answers from half the facts. This post shows how chunking works in LangChain, using one short document and the real output of each step.

## Definitions

```definitions
Chunk: A piece of a document that is stored, searched and retrieved as one unit.
Chunk size: The maximum length a splitter aims for. LangChain counts characters by default, not tokens.
Chunk overlap: Text repeated at the end of one chunk and the start of the next, up to a set length.
Separator: The text a splitter cuts at, such as a blank line or a space.
Embedding: A list of numbers representing the meaning of a text, used to find chunks similar to a question.
```

## Where chunking fits

Chunking happens while you prepare documents, before anyone asks a question.

```steps
Load: Read the source files as text.
Split: Cut the text into chunks.
Embed: Turn each chunk into an embedding.
Store: Save the embeddings, text and metadata in a vector store.
Retrieve: Find the chunks closest to a question and give them to the model.
```

Chunk size is a trade-off. Small chunks match a question precisely but can lack context. Large chunks carry more context, but mix topics and cost more tokens. LangChain's [chunking guide](https://docs.langchain.com/oss/python/langchain/chunking) is clear that no single size is best.

## The example document

Install the package with `pip install langchain-text-splitters`. The output below comes from version 1.2.0. The sizes are far smaller than you would use in practice, so the cuts are easy to see.

```python policy.py
policy = """# Refund policy

## Physical items

You can return a physical item within 30 days of delivery. The item must be unused and in its original box.

We refund the item price to your original payment method. Shipping fees are not refunded unless the item arrived damaged.

## Digital items

Digital items can be refunded within 7 days, as long as you have not downloaded them.
"""

# The two paragraphs about physical items
text = policy.split("## Physical items\n\n")[1].split("\n\n## Digital")[0]
```

## How the recursive splitter works

LangChain recommends starting with `RecursiveCharacterTextSplitter`. It has an ordered list of separators: blank line, new line, space, then nothing at all, which means cutting between any two characters.

```diagram
{
  "alt": "The splitter tries a blank line, then a new line, then a space, then any character. Pieces that fit are kept at each stage, and pieces that are too big move on to the next separator.",
  "caption": "Only pieces that are still too big move down to the next separator.",
  "boxes": [
    { "label": "Blank line", "x": 40, "y": 30, "w": 200, "h": 48 },
    { "label": "New line", "x": 40, "y": 114, "w": 200, "h": 48 },
    { "label": "Space", "x": 40, "y": 198, "w": 200, "h": 48 },
    { "label": "Any character", "x": 40, "y": 282, "w": 200, "h": 48 },
    { "label": "too big", "x": 150, "y": 86, "w": 90, "h": 20, "style": "note" },
    { "label": "too big", "x": 150, "y": 170, "w": 90, "h": 20, "style": "note" },
    { "label": "too big", "x": 150, "y": 254, "w": 90, "h": 20, "style": "note" },
    { "label": "Fits: keep it", "x": 420, "y": 114, "w": 180, "h": 132, "style": "strong" }
  ],
  "lines": [
    { "d": "M140 78V110" }, { "d": "M140 162V194" }, { "d": "M140 246V278" },
    { "d": "M240 54H510V110" }, { "d": "M240 138H416" }, { "d": "M240 222H416" }, { "d": "M240 306H510V250" }
  ]
}
```

It cuts at the first separator it finds in the text. Pieces that are still too big are cut again with the next one. Neighbouring small pieces are then joined back together, as long as the result stays within the chunk size.

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(chunk_size=130, chunk_overlap=0)
for chunk in splitter.split_text(text):
    print(len(chunk), chunk)
```

```text Output
107 You can return a physical item within 30 days of delivery. The item must be unused and in its original box.
121 We refund the item price to your original payment method. Shipping fees are not refunded unless the item arrived damaged.
```

Each paragraph fits, so each becomes a chunk. Now set `chunk_size=80`:

```text Output
75 You can return a physical item within 30 days of delivery. The item must be
31 unused and in its original box.
79 We refund the item price to your original payment method. Shipping fees are not
41 refunded unless the item arrived damaged.
```

The third chunk ends with "Shipping fees are not", and the fourth starts with "refunded unless the item arrived damaged". Read alone, the fourth chunk suggests the wrong rule.

## Cutting at sentences

The default list has no separator for sentences. After new lines, it goes straight to spaces. You can add one:

```python
splitter = RecursiveCharacterTextSplitter(
    chunk_size=80,
    chunk_overlap=0,
    separators=["\n\n", "\n", r"(?<=\.)\s", " ", ""],
    is_separator_regex=True,
)
```

```text Output
58 You can return a physical item within 30 days of delivery.
48 The item must be unused and in its original box.
57 We refund the item price to your original payment method.
63 Shipping fees are not refunded unless the item arrived damaged.
```

Every chunk is now a full sentence. This simple pattern also cuts after abbreviations such as "Dr.", so test it on your own text.

## What overlap really does

Overlap repeats some text so an idea cut at a boundary has a better chance of staying whole. With the default separators, `chunk_size=80` and `chunk_overlap=20`, the first two chunks become:

```text Output
75 You can return a physical item within 30 days of delivery. The item must be
48 The item must be unused and in its original box.
```

The second chunk now makes sense on its own. But overlap is a limit, not a promise. LangChain repeats whole pieces, never part of one. With `chunk_size=130` and `chunk_overlap=40`, this text gets **no overlap at all**, because each piece is a full paragraph longer than 40 characters.

LangChain suggests starting with an overlap of 10% to 20% of the chunk size. Print a few chunks to check you are getting it.

## Keeping the headings

"Digital items can be refunded within 7 days" is clear on its own. "We refund the item price" is not: which items? The answer is in the heading, so split on headings first and by size second.

```python
from langchain_text_splitters import MarkdownHeaderTextSplitter

by_heading = MarkdownHeaderTextSplitter(
    headers_to_split_on=[("#", "title"), ("##", "section")]
)
by_size = RecursiveCharacterTextSplitter(chunk_size=130, chunk_overlap=0)

chunks = by_size.split_documents(by_heading.split_text(policy))
print(chunks[1].metadata)
```

```text Output
{'title': 'Refund policy', 'section': 'Physical items'}
```

You can use this metadata to filter searches and show sources. By default, though, the headings are removed from the chunk's text, and vector stores normally embed only the text. To make headings count in the search, add them back:

```python
for chunk in chunks:
    heading = f"{chunk.metadata['title']} > {chunk.metadata['section']}"
    chunk.page_content = f"{heading}\n\n{chunk.page_content}"
```

This makes each chunk a little longer, so leave room for it in your chunk size.

## Counting tokens instead

Embedding models limit tokens, not characters. This version splits the same way but measures in tokens. It also needs `pip install tiktoken`.

```python
splitter = RecursiveCharacterTextSplitter.from_tiktoken_encoder(
    encoding_name="o200k_base", chunk_size=30, chunk_overlap=0
)
```

Here, the two paragraphs come to 24 and 22 tokens. Use the encoding that matches your embedding model, because other models count differently.

## What to use when

| Your text | Start with |
|---|---|
| Plain prose | `RecursiveCharacterTextSplitter` |
| Markdown with headings | `MarkdownHeaderTextSplitter`, then split by size |
| Source code | `RecursiveCharacterTextSplitter.from_language` |
| Strict token limits | `from_tiktoken_encoder` |
| Short, self-contained entries | No splitting: one entry per chunk |

LangChain also has a `SemanticChunker`, which cuts where the meaning shifts. Its guide says the package is unmaintained and recommends the splitters above for new work.

## Where to start

LangChain's guide uses 1,000 characters with an overlap of 200 in its examples, which is a reasonable first try. Then:

1. Print 20 chunks and read them. If you can't understand one alone, the model may not either.
2. Write down real questions and the passage that answers each one.
3. Check how often that passage is retrieved.
4. Change one setting, then measure again.

If all your documents fit comfortably in the model's context, you may not need chunking at all. Try that first.
