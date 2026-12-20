# Portfolio

A data analytics portfolio built with Next.js and Tailwind CSS. One field of 579 dots rearranges into a chart for each
project, because one card payment in 579 in the fraud dataset is fraudulent.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` makes the production version. Every page is static, so it can be hosted
anywhere that runs Next.js.

## Change the content

| To change | Edit |
| --- | --- |
| Name, email, links, work, education, skills | `lib/site.ts` |
| The introduction in the About section | `app/page.tsx` |
| Project titles, text, links, order and credits | `lib/projects.ts` |
| Which charts a project page shows | `components/project-charts.tsx` |
| Colours and type sizes, light and dark | `app/globals.css` |

## Data

The charts read two generated files: `data/fields.json` (where each of the 579 dots goes for each project) and
`data/charts.json` (the numbers on the project pages).

To rebuild them, clone the project repositories into one folder and run:

```bash
python scripts/prepare_data.py <folder of cloned repositories> <FootyStats players csv> <EcoVision image folder>
```

The climate project has one extra step. This runs the analysis from a clone of
[NASA-K-MEANS-CLUSTERING](https://github.com/TBanks7/NASA-K-MEANS-CLUSTERING) and saves its results to `scripts/raw/`:

```bash
python scripts/nigeria_climate.py <folder of that repository>
```

Run it before `prepare_data.py` if you change the clustering. It needs that project's `requirements.txt` installed.
`prepare_data.py` needs pandas and numpy.
