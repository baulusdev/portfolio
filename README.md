# Luis Herzog · Portfolio

A one-page portfolio built with [reveal.js](https://revealjs.com) in **scroll view**, using the built-in **simple** theme. It has an English/German switch, three questions for visitors, and the EnBizCard digital business card at the end.

## Put it on GitHub Pages

1. Create a repository, for example `luis-herzog.github.io` (or any name).
2. Upload everything in this folder to the repository root, so `index.html` sits at the top level.
3. In the repository, open **Settings → Pages**, set **Source** to *Deploy from a branch*, pick `main` and `/ (root)`, and save.
4. After a minute or so the site is live at `https://<username>.github.io/` (or `https://<username>.github.io/<repo>/`).

## Files

```
index.html              page structure (one <section> per screen)
assets/css/style.css    layout and styling on top of the reveal.js "simple" theme
assets/js/i18n.js       ALL texts, English + German. Edit texts here.
assets/js/main.js       language switch, questions, scroll view settings
assets/img/             portrait + favicon
card/                   your EnBizCard (index.html, photo, .vcf)
```

## Common edits

- **Change a text:** edit it in `assets/js/i18n.js`, in both `en` and `de`.
- **Add an email address:** set `email` at the top of `assets/js/main.js`. A "Send by email" button then appears.
- **Change the WhatsApp number or LinkedIn link:** same place, `CONTACT` at the top of `main.js`.
- **Update the business card:** make a new card on enbizcard.vishnuraghav.com and replace the files in `card/` with the new ones. Keep the folder name `card`. If the `.vcf` file gets a different name, update the "Save contact" link in `index.html`.
- **Link straight to a language:** `…/index.html?lang=de` or `?lang=en`. Without this, the page follows the visitor's browser language and remembers their choice.
- **Link straight to a section:** for example `…/#/card` or `#/your-turn`.

## Notes

- reveal.js (6.0.2) and the theme fonts load from public CDNs, so the page needs an internet connection.
- The site has no server: visitor answers go to you through WhatsApp, or are copied for a LinkedIn message.
