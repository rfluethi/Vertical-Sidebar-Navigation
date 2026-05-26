# .wordpress-org/

This folder contains the visual assets shown on the plugin's
WordPress.org listing page.

When deploying via SVN, this folder is **NOT** placed under `trunk/`.
Its contents go to the SVN repository's `assets/` directory directly:

```
plugins.svn.wordpress.org/vertical-sidebar-navigation/
├── assets/        ← this folder's contents go here
└── trunk/         ← the rest of the plugin
```

## Required files

| File | Size | Format | Purpose |
|---|---|---|---|
| `icon-256x256.png` | 256×256 | PNG | High-density plugin icon |
| `icon-128x128.png` | 128×128 | PNG | Standard plugin icon |
| `banner-1544x500.png` | 1544×500 | PNG | Retina banner |
| `banner-772x250.png` | 772×250 | PNG | Standard banner |
| `screenshot-1.png` | ≤ 1280px wide | PNG | First listing screenshot |

The SVG source files for these renders live in the **private** workspace
folder `/Assets/` (outside this repo) and are not part of the public
distribution.
