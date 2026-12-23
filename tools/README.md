# Tools

`W` = work folder (needs `locks/ wav/ neu/ final/ look/ media/`), `T` = folder with calendar answers saved as JSON.

- `make.sh <id> [show]`: build a reel, add its theme song, set the volume (-29.4 LUFS) -> `$W/final/<id>.mp4`
- `check.sh <idfile> <name>`: size, length, loudness and a picture sheet of all reels in the list
- `upload.sh <tag> <idfile>`: push videos to branch `media-v2-<tag>` and compare the online copies
- `yt.js`, `tt.js`: YouTube and TikTok version of every post (needs `all.txt`, `swap.json`, `shas2.txt`, `v<tag>.txt` in `$W`)
- `ytcheck.js`, `ttcheck.js`: compare the calendar with the plan
