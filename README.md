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

`scripts/fetch_climate.py` downloads the NASA POWER climate averages behind the clustering project and saves them to
`scripts/raw/climate.csv`. It takes more than ten minutes. The scripts need pandas, numpy and scikit-learn.
