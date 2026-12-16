#!/usr/bin/env python3
"""Adds ?v=<stamp> to every local css/js link in index.html so browsers fetch the
new files after each deploy instead of serving old cached copies."""
import re,time,pathlib
p=pathlib.Path(__file__).resolve().parent.parent/'index.html'
s=p.read_text(encoding='utf8')
v=time.strftime('%Y%m%d%H%M%S')
s=re.sub(r'((?:src|href)="(?:js|css)/[^"?]+)(\?v=[^"]*)?"',lambda m:m.group(1)+'?v='+v+'"',s)
p.write_text(s,encoding='utf8')
print('stamped',v)
