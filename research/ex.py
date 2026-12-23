import re,html,sys,glob,urllib.parse
def cl(x):
    x=re.sub(r'<sup.*?</sup>','',x,flags=re.S);x=re.sub(r"<style.*?</style>",'',x,flags=re.S);x=re.sub(r'<(?:"[^"]*"|\'[^\']*\'|[^>"\'])*>',' ',x);return re.sub(r'\s+',' ',html.unescape(x)).strip()
def cells(r):return [cl(c) for c in re.findall(r'<t[hd]\b.*?(?=<t[hd]\b|</tr>)',r,re.S)]
def rows(x):return [c for c in (cells(r) for r in re.findall(r'<tr\b.*?</tr>',x,re.S)) if any(c)]
for f in sys.argv[1:] or sorted(glob.glob('p/*.html')):
    h=re.sub(r'<script.*?</script>','',open(f).read(),flags=re.S);print('\n##',urllib.parse.unquote(f[2:-5]))
    i=h.find('infobox');ib=h[i:h.find('</table>',i)];on=0
    for r in rows(ib):
        k=' '.join(r)
        if r[0].startswith(('Position','Place of birth')):print(k[:110])
        if 'Senior career' in k:on=1;continue
        if 'International career' in k:print('--INT');on=1;continue
        if re.match('Managerial|Medal|\*|Signature',k):on=0
        if on and 'Years' not in k:print('  '+' '.join(r))
    j=max(h.find('id="Career_statistics"'),h.find('id="Statistics"'),h.find('id="Career_statistics_and'))
    for t in re.findall(r'<table.*?</table>',h[j:j+400000],re.S)[:3]:
        R=rows(t)
        if len(R)<4:continue
        print('H',' | '.join(R[0])[:160]);
        for r in R:
            if re.search(r'career total|^total|grand total',' '.join(r[:1]),re.I):print('T',' | '.join(r)[:200])
