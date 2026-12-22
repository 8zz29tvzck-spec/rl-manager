"""Write the checked player facts in tools/facts_2027.txt into data/*.js.

Player lines gain up to three fields after the contract year: height (cm), weight (kg), and "c" when the contract year is
confirmed. Ages are worked out as at AGE_ON, about when a new career starts. Safe to run again after editing the facts.
"""
import re
import sys
from datetime import date

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
AGE_ON = date(2027, 3, 1)
FILES = ['nrl', 'nrlw', 'sl', 'ch', 'cups', 'overseas']


def norm(s):
    return re.sub(r'[^a-z]', '', s.lower().replace('é', 'e'))


def age(born):
    if len(born) == 4:
        return AGE_ON.year - int(born) - 1 if AGE_ON.month < 7 else AGE_ON.year - int(born)
    y, m, d = map(int, born.split('-'))
    return AGE_ON.year - y - ((AGE_ON.month, AGE_ON.day) < (m, d))


facts = {}
for line in open(f'{ROOT}/tools/facts_2027.txt', encoding='utf-8'):
    line = line.strip()
    if line and not line.startswith('#'):
        club, name, *rest = line.split('|')
        facts[(club, norm(name))] = rest

used = set()
LINE = re.compile(r"^((?:\{ id: .*players: `)?)((?:[^|`{}]*\|){7}\d{4})((?:\|[^|`]*)*)(.*)$")
for f in FILES:
    path, club, out = f'{ROOT}/data/{f}.js', 'OVS' if f == 'overseas' else None, []
    for ln in open(path, encoding='utf-8').read().split('\n'):
        m = re.match(r"\{ id: '([^']+)'", ln)
        if m:
            club = m.group(1)
        m = None if ln.startswith('//') else LINE.match(ln)
        if m:
            v = m.group(2).split('|')
            key = (club, norm(v[0]))
            if key in facts:
                used.add(key)
                born, cm, kg, end = facts[key]
                if born:
                    v[2] = str(age(born))
                if end:
                    v[7] = end
                extra = '|'.join([cm, kg, 'c' if end else '']).rstrip('|')
                ln = m.group(1) + '|'.join(v) + ('|' + extra if extra else '') + m.group(4)
        out.append(ln)
    open(path, 'w', encoding='utf-8').write('\n'.join(out))
print(f'applied {len(used)} of {len(facts)}')
for k in sorted(set(facts) - used):
    print('not in the data files:', *k)
