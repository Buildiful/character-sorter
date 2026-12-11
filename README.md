# Character Sorter

Turn text into a typographic poster, with the original above its sorted characters.

**Built by Buildiful®** · v1.0.0

## Use

- Enter up to 2,000 grapheme clusters (as supported by the browser; older browsers fall back to Unicode code points). Whitespace counts toward the input limit but is not included in the sorted grid. Original capitalization, accents, punctuation and visible symbols are preserved; duplicates are retained. Disable “Include numbers and symbols” for letters only.
- Alphabetical sorting uses English collation, with letters first, then numbers, punctuation, and other symbols; identical characters always remain contiguous. Reverse alphabetical reverses ordering within these categories. Frequency sorts by most frequent first, and Unicode order uses exact code points.
- Customize the paper size, background, original and sorted text colors and local font families independently. Theme is independent from poster styling. PDF is a single-page, lossless 300 dpi raster poster at A4 or US Letter dimensions; text is not selectable in the PDF. Font appearance and glyph coverage depend on the device. Long or unusually formatted text may require small type to fit a single page.
- “Try a poem” loads William Shakespeare’s Sonnet 18 (public-domain text, modern spelling/punctuation). The sample is a test of the tool, not a separate text source service.

## Deploy

Place these files at the root of the `character-sorter` GitHub Pages repository, including `.nojekyll`. No build step, API key or server is required. The supplied Buildiful Tool Shell v1.0 and unmodified Buildiful Analytics v2.1.0 module are included. The module tracks only allowlisted `sample_loaded` and `poster_exported` events, subject to its consent policy. See `ANALYTICS.md`, `privacy.html`, `LICENSE`, and `TRADEMARKS.md`.
