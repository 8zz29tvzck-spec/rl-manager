"""Apply contract end years from tools/contracts_2027.txt to data/nrl.js.

Each tracker line is CLUB|Name|VALUE where VALUE is:
  OFF  -> listed as off contract; the tracker labels are ambiguous, so assumed 2028
  NS   -> contract not stated in the tracker, assumed 2028
  YYYY -> year as stated in the tracker
Unmatched entries are printed and left alone.
"""
import re
import sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
CLUB_ALIAS = {'WAR': 'NZW'}  # tracker uses WAR, game data uses NZW


def norm(s):
    return re.sub(r'[^a-z]', '', s.lower())


want = {}
for line in open(f'{ROOT}/tools/contracts_2027.txt', encoding='utf-8'):
    line = line.strip()
    if not line:
        continue
    club, name, val = line.split('|')
    club = CLUB_ALIAS.get(club, club)
    if val in ('OFF', 'NS'):
        year = '2028'  # tracker labels are ambiguous; see README note. Change here to '2027' for the literal reading.
    else:
        year = val
    want[(club, norm(name))] = year

path = f'{ROOT}/data/nrl.js'
src = open(path, encoding='utf-8').read().split('\n')
club = None
used = set()
matched = 0
out = []
for ln in src:
    m = re.match(r"\{ id: '([A-Z]+)'", ln)
    if m:
        club = m.group(1)
    # Player line: Name|Pos|Age|Nat|CA|PA|Tags|Year, with any trailing text (e.g. the closing backtick) kept.
    m2 = re.match(r'^([^|]*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|[^|]*\|)(\d{4})(.*)$', ln)
    if m2 and club is not None:
        key = (club, norm(m2.group(1).split('|')[0]))
        if key in want:
            ln = m2.group(1) + want[key] + m2.group(3)
            used.add(key)
            matched += 1
    out.append(ln)

open(path, 'w', encoding='utf-8').write('\n'.join(out))
print(f'matched {matched} of {len(want)} tracker entries')
for k in sorted(set(want) - used):
    print(f'not found in nrl.js: {k[0]} {k[1]}')
