# Kickonomics Studio

Renders the Instagram carousels for [@thekickonomics](https://www.instagram.com/thekickonomics).

- `posts/<id>/post.json`: slides, numbers, sources, caption
- `posts/<id>/hero.jpg`, optional `slideN.jpg`: background images
- `node render.js [id]` (needs Playwright): writes PNG slides, `caption.txt`, `fact-check.md` and `flow-prompts.md` to `out/<id>/`
- `out/<id>/NN.jpg`: JPG copies of the slides, used for scheduling

Rules: no number without a source, no betting promotion, no AI images of real players, no financial advice.

Club crests are trademarks of their respective clubs and are used for editorial identification only. Not affiliated with any club or league.
