# 15: Product pages

- Status: Proposed (2026-12-25), with the build of ADR 0038 and 0039
- Decision records: [ADR 0038](../decisions/0038-product-direction.md),
  [ADR 0039](../decisions/0039-decisions-page.md)

Where this document and an older one differ on the hero, layout, link colour or headings, this one
is current.

## Product colours

`data-product` on any element sets `--field` and `--tint` for everything inside it.

| Product        | Field     | White on field | Tint, light | Ink, muted on it | Tint, dark | Ink, muted on it |
| -------------- | --------- | -------------- | ----------- | ---------------- | ---------- | ---------------- |
| `aria`         | `#d63f00` | 4.59:1         | `#fff0e9`   | 15.87:1, 5.56:1  | `#261a15`  | 14.05:1, 7.21:1  |
| `blinkql`      | `#0062b1` | 6.21:1         | `#e8f2fb`   | 15.56:1, 5.45:1  | `#131f2b`  | 13.85:1, 7.11:1  |
| `blinkql-deep` | `#0c2540` | 15.51:1        | `#e8f2fb`   | 15.56:1, 5.45:1  | `#131f2b`  | 13.85:1, 7.11:1  |
| `workclock`    | `#2c3fb8` | 8.37:1         | `#eceefb`   | 15.28:1, 5.35:1  | `#191c30`  | 13.95:1, 7.16:1  |
| `job-matcher`  | `#23573f` | 8.38:1         | `#e8f2ec`   | 15.41:1, 5.4:1   | `#15211b`  | 13.78:1, 7.08:1  |
| `fiscalclock`  | `#7a2f5c` | 8.79:1         | `#f8ecf3`   | 15.36:1, 5.38:1  | `#251822`  | 14.15:1, 7.26:1  |

- Text on a field is always white, in both themes. Focus outlines there are white too (`on-field`).
- A tint only ever holds that product's own words.
- A new product needs a field with at least 4.5:1 against white, and both tints.

## Type

- `headline`: weight 500, letter-spacing −0.028 em. Page titles (`text-display`), product names
  (`text-product`) and section titles (`text-2xl`).
- `headline-sm`: weight 600, letter-spacing −0.01 em. Everything smaller.

## Layout

- One 75rem column with 16, 24 or 32 px gutters, for the header, pages and footer.
- **Stage:** a field that starts at the column's edge and runs off the other side of the screen.
  Products alternate sides. Screenshots run off its lower edge; diagrams sit whole on a card.
  `px-edge`, `ml-edge` and the others measure from the screen's edge to the column.
- **Ledger:** date, title, then a sentence, between hairlines. Experience and notes.
- Case studies: title, summary and facts on the tint, the main picture on the field, then sections
  with the heading on the left and the text on the right.

## The replay

- Real times only, from `src/content/race.ts`, with the machine and the column count beside them.
- Runs only on a click. While it runs, the changing digits are hidden from screen readers and the
  result is announced once at the end.

## Buttons and links

- Primary button: ink on paper, fully round. On a field: white with ink text.
- Links: the colour of the text around them, always underlined.
