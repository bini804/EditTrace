# EditTrace

![Engine](https://img.shields.io/badge/JavaScript-Browser-126459) · [Run from a terminal](#run-from-a-terminal) · [Animated walkthrough](#local-walkthrough)

Score a transcript against a reference and inspect the word pairs that account for its word error rate.

![EditTrace showing the missing word new, Friday replaced by Monday and an extra blue, yielding three edits over sixteen reference words](./preview.png)

**[Download app ZIP](https://github.com/bini804/EditTrace/archive/refs/heads/main.zip)** · [Full-size preview](./preview.png) · [Tests](./test.cjs)

Extract the ZIP and open `index.html` in a modern browser. No account, speech service or installation required.

## Try it

1. Select **Errors only**. The example omits “new”, substitutes “Monday” for “Friday” and inserts “blue”. Three edits divided by sixteen reference words gives 18.75%, displayed as 18.8%.
2. Select a pair for an explanation. Expand the distance matrix to see the minimum-cost alignment.
3. Make the two texts identical and align again for 0% error. Try a reference of “one” and a transcript of “one two three” to see why insertions can push error above 100%.

## Scoring

Both inputs are normalized to Unicode NFC. Optional settings lowercase the words and replace punctuation with spaces before splitting on whitespace. Punctuation removal can split contractions. The app compares supplied text and does not transcribe audio.

The Levenshtein matrix stores the minimum number of substitutions, deletions and insertions between prefixes. Each edit costs one. Backtracking prefers a diagonal move, then a deletion, then an insertion when costs tie. Alternative paths may have different edit categories with the same total. The breakdown bar includes matches. The word error rate denominator counts reference words only.

Work and memory are O(mn) for positive word counts m and n. Each input accepts up to 400 words and 12,000 characters. A blank transcript scores as all deletions. The reference must contain a word. The matrix view shows up to 20 words on each axis. JSON export contains the full matrix and normalized text, so handle exported files accordingly.

## Development

Run `node --test test.cjs` with Node.js 20+. The tests check all edit categories and compare 930 short sequence pairs against independent recursive distance calculations. `engine.js` implements alignment. `app.js` manages the interface and exports.

## Local walkthrough

![Animated walkthrough of EditTrace showing edit counts with synthetic data](./tour.gif)

[Open the second screenshot](./example.png)

### Run from a terminal

Use Git and Python 3.10 or newer. Python serves the static files on your computer. The calculations run in your browser. On Windows you can replace `python` with `py`.

```sh
git clone https://github.com/bini804/EditTrace.git
cd EditTrace
python -m http.server 8180 --bind 127.0.0.1
```

Visit [localhost on port 8180](http://127.0.0.1:8180/). Stop the server with Ctrl+C. With Node.js 20 or newer, run the tests from the same folder.

```sh
node --test test.cjs
```

### Architecture

```mermaid
flowchart LR
    A["Transcript pair"] --> B["Word alignment"]
    B --> C["Edit counts"]
```

