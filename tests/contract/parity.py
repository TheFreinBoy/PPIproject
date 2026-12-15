"""Compare the executable JS rules with the reference Python implementation."""
from itertools import product
from pathlib import Path
import json
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root))
from edutask.model import Task, status
from edutask.reminder import should_notify

cases, expected = [], []
for delta, done, enabled in product([None, -1, 0, 1, 86399, 86400, 86401], [True, False], [True, False]):
    task = Task('id', 'Звіт', 'Python', 0, delta, done, enabled)
    cases.append(dict(due=None if delta is None else delta * 1000, done=done, enabled=enabled))
    expected.append([status(task, 0), should_notify(task, 0)])
script = """
const d = require('./src/js/domain');
const tasks = JSON.parse(require('fs').readFileSync(0, 'utf8'));
process.stdout.write(JSON.stringify(tasks.map(t => [d.labels[d.status(t,0)], d.notify(t,0)])));
"""
out = subprocess.check_output(['node', '-e', script], input=json.dumps(cases).encode(), cwd=root)
actual = json.loads(out)
assert actual == expected, [(c,a,b) for c,a,b in zip(cases,actual,expected) if a!=b]
print(f'Python / JS: {len(cases)} scenarios matched')

