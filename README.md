# QH Align — Project Website

Pure-static, bilingual (EN / 中文) academic project website for:

> **QH Align: Pre-Adaptation Selection of Vision Language Action Models via First-Step Noise–Representation Alignment**  
> *arXiv Preprint · [arXiv:2612.34418](https://arxiv.org/abs/2612.34418)*  
> Zheyu Lin¹˒³, Tianle Shi²˒³, Xiaolong Wu³, SongLin Dong³, Xinyuan Chang⁴, Xin Geng¹, Zhiheng Ma³  
> ¹ Southeast University · ² Shenzhen University · ³ Shenzhen University of Advanced Technology · ⁴ Alibaba Group

## Local Preview

Open `index.html` directly in a browser (supports `?lang=zh` or `?lang=en`, plus top-right toggle), or serve locally:

```bash
python3 -m http.server 8000 --directory .
```

## Updating Links & Copy

- **Links / BibTeX / Default Language**: edit `assets/js/config.js`
- **Bilingual Blog Copy (EN / 中文)**: edit `assets/js/i18n.js`
- **Structured Experiment Data**: `assets/js/data.js`

## GitHub Pages Deployment

Push this folder's contents to a repository (root, `docs/`, or `gh-pages` branch) and enable GitHub Pages. All fonts, figures, charts, and videos are bundled locally under `assets/`.
