#!/usr/bin/env python3
"""Stamp a version on every module import so browsers fetch fresh files after each deploy.
Run before committing: python3 tools/stamp.py"""
import re, pathlib, time
root = pathlib.Path(__file__).resolve().parent.parent
v = time.strftime('%Y%m%d%H%M%S')
pat = re.compile(r"""((?:from|import)\s*\(?\s*['"])(\.{1,2}/[^'"?]+\.js)(\?v=\w+)?(['"])""")
for f in list(root.glob('*.js')) + list(root.glob('data/*.js')):
    s = f.read_text(); n = pat.sub(lambda m: f"{m.group(1)}{m.group(2)}?v={v}{m.group(4)}", s)
    if n != s: f.write_text(n)
idx = root / 'index.html'; s = idx.read_text()
idx.write_text(re.sub(r'src="boot\.js(\?v=\w+)?"', f'src="boot.js?v={v}"', s))
sw = root / 'sw.js'; files = sorted(str(f.relative_to(root)) for f in list(root.glob('*.js')) + list(root.glob('data/*.js')) if f.name != 'sw.js') # what a phone keeps for playing with no connection
sw.write_text(re.sub(r"const V = '\w*', FILES = \[.*?\];", f"const V = '{v}', FILES = {files};", sw.read_text()))
# boot.js asks for every file a game needs at once, instead of finding them one import at a time
def needs(start):
    seen, todo = [], [start]
    while todo:
        f = todo.pop(0)
        if f in seen: continue
        seen.append(f)
        for m in re.finditer(r"^(?:import|export)\b[^;]*?from\s*'(\.{1,2}/[^'?]+)", (root / f).read_text(), re.M):
            p = ((root / f).parent / m.group(1)).resolve().relative_to(root)
            if p.suffix == '.js': todo.append(str(p))
    return seen
boot = root / 'boot.js'; coach, pro = needs('app.js'), needs('proapp.js')
boot.write_text(re.sub(r"const V = '\w*', BOTH = \[.*?\], COACH = \[.*?\], PRO = \[.*?\];", f"const V = '{v}', BOTH = {[f for f in coach if f in pro]}, COACH = {[f for f in coach if f not in pro]}, PRO = {[f for f in pro if f not in coach]};", boot.read_text()))
print('stamped', v)
