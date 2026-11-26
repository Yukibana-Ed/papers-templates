# Yukibana Papers templates

The templates of [Yukibana Papers](https://papers.yukibana.dev)' "New paper" gallery. Each folder is a project that builds
as it is:

| Folder | What | Format |
| --- | --- | --- |
| `latex-article` | Article: single column, abstract, table, bibliography | LaTeX |
| `latex-conference` | Two-column conference paper | LaTeX |
| `latex-thesis` | Thesis: title page, front matter, a file per chapter | LaTeX |
| `latex-slides` | Beamer slides, 16:9 | LaTeX |
| `latex-cv` | One-page CV | LaTeX |
| `typst-article` | Article | Typst |
| `typst-slides` | Slides, 16:9, no packages | Typst |

A template is a plain folder:

- the sources;
- `papers.toml`, which declares how it builds (engine, TeX Live year or Typst version);
- `template.toml`, which gives its name, description, category, format, engine, root file and licence. Its `[fields]` name
  the plain text that the app replaces with the paper's title and authors. There is no templating language: the folder
  builds as it is;
- `thumbnail.png`, page 1, rendered by CI.

`index.json` lists every template for the gallery; `node scripts/index.mjs` writes it, and CI checks it. `node
scripts/build.mjs` builds every template and renders its thumbnail. CI does both on every change and every night.

Publishers' classes (IEEEtran, acmart, llncs and the like) are not copied here: their own pages are linked from the
templates they resemble (`see-also`). TeX Live provides the classes themselves.

## Licence

[0BSD](LICENSE): use a template for anything, with no notice to keep.
