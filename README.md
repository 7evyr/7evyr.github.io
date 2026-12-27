# 7evyr.github.io

Links page at https://7evyr.github.io

## Add, remove or reorder things

Edit `links.json` (on github.com: open the file, press the pencil, then Commit changes). The page shows them in the same order as the file. Each one looks like this:

```json
{
  "title": "Nebula",
  "desc": "One line about it.",
  "kind": "Obsidian plugin",
  "scene": "graph",
  "image": "img/nebula.jpg",
  "action": "Get the plugin",
  "url": "https://github.com/7evyr/obsidian-nebula"
}
```

`image` is a picture in the `img` folder, 16:10 and about 1728 px wide. `action` is the text on the button. `kind` is the grey word in the list on the first screen. `scene` is what the background turns into: `bars`, `jet`, `graph` or `city`. `bio` near the top of the file is the big heading.

Put a comma between items, none after the last one. The page updates about a minute after you commit.

## Background

`scene/scene.js` draws 90,000 points with WebGL. The city is Manhattan south of 80th Street, made from the building outlines and roof heights in [NYC Open Data](https://data.cityofnewyork.us/d/5zhs-2jue). Heights are drawn 1.4 times taller, and tower setbacks are simplified. The jet comes from the Wraith model. Without WebGL, or with reduced motion turned on, the page still works.

## Wraith

`wraith/` is the 3D showcase of the Wraith jet. `wraith/#nerds` opens it with the calculations showing and `wraith/#look` opens the free 3D view. The code in `app.js` is a build; its source is kept outside this repo. Library and texture licenses are in `wraith/licenses.txt`.

The Inter typeface (`inter.woff2`) is under the SIL Open Font License 1.1 (`Inter-LICENSE.txt`).
