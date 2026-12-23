: "${W:?set W to a work folder}"
# upload.sh <tag> <file with ids> : uploads final/<id>.mp4 on branch media-v2-<tag> and compares the online copies
slug=$(git -C "$(dirname "$0")" remote get-url origin | sed -E "s,\.git$,,; s,.*/([^/]+/[^/]+)$,\1,"); R=$(cd "$(dirname "$0")/.." && pwd); m=$1; b=media-v2-$m; d=$W/media/$b; mkdir -p $d/out/reels; cd $d
[ -d .git ] || { git init -q -b $b; git config user.name "$(git -C $R log -1 --format=%an)"; git config user.email "$(git -C $R log -1 --format=%ae)"; git remote add origin "$(git -C $R remote get-url origin)"; }
for i in $(cat $W/$2); do cp -lf $W/final/$i.mp4 out/reels/ || echo "MISSING $i"; done
git add -f out; git commit -qm "Final videos $m"
for t in 1 2 3 4; do git push -q -u origin $b 2>/dev/null && break; sleep $((t*5)); done
sha=$(git rev-parse HEAD); [ "$sha" = "$(git ls-remote origin $b | cut -f1)" ] && echo "$m $sha" || echo "PUSH FAILED $m"
echo "$m $sha" >> $W/shas2.txt
cat $W/$2 | xargs -P4 -I{} sh -c "curl -sfL --retry 3 https://raw.githubusercontent.com/$slug/$sha/out/reels/{}.mp4 | cmp -s - out/reels/{}.mp4 && echo OK || echo 'DIFF {}'" | sort | uniq -c
