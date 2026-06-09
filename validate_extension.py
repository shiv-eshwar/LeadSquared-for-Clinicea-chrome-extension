import json, os

base = r'C:\Users\shivs\Documents\antigravity\magical-volta\lsq-clinicea-panel'

# 1. Validate manifest.json
with open(os.path.join(base, 'manifest.json')) as f:
    manifest = json.load(f)
print('manifest.json: VALID JSON')
print('  name:', manifest['name'])
print('  version:', manifest['version'])
print('  manifest_version:', manifest['manifest_version'])
print('  permissions:', manifest['permissions'])
print('  side_panel default_path:', manifest['side_panel']['default_path'])
print('  background service_worker:', manifest['background']['service_worker'])
rules_path = manifest['declarative_net_request']['rule_resources'][0]['path']
print('  rules path:', rules_path)

# 2. Validate rules.json
with open(os.path.join(base, 'rules.json')) as f:
    rules = json.load(f)
print('\nrules.json: VALID JSON with', len(rules), 'rules')
for r in rules:
    headers = [h['header'] for h in r['action']['responseHeaders']]
    print('  Rule', r['id'], '-', r['action']['type'], '-', headers)

# 3. Check all files referenced in manifest exist
files_to_check = [
    manifest['side_panel']['default_path'],
    manifest['background']['service_worker'],
    manifest['declarative_net_request']['rule_resources'][0]['path'],
    manifest['action']['default_icon']['16'],
    manifest['action']['default_icon']['32'],
    manifest['action']['default_icon']['48'],
    manifest['action']['default_icon']['128'],
]
print('\nFile reference checks:')
all_ok = True
for fname in files_to_check:
    path = os.path.join(base, fname)
    exists = os.path.exists(path)
    size = os.path.getsize(path) if exists else 0
    status = 'EXISTS (' + str(size) + ' bytes)' if exists else 'MISSING!'
    if not exists:
        all_ok = False
    print(' ', fname + ':', status)

# 4. Check sidepanel.html references
with open(os.path.join(base, 'sidepanel.html')) as f:
    html = f.read()
assert 'sidepanel.css' in html, 'CSS ref missing!'
assert 'sidepanel.js' in html, 'JS ref missing!'
assert 'lsq-frame' in html, 'iframe id missing!'
assert 'microphone' in html, 'Microphone permission missing!'
assert 'camera' in html, 'Camera permission missing!'
assert 'sandbox' in html, 'sandbox attr missing!'
print('\nsidepanel.html: All references valid')
print('  sidepanel.css: referenced')
print('  sidepanel.js: referenced')
print('  iframe#lsq-frame: present')
print('  microphone + camera allow: present')
print('  sandbox: present')

# 5. Check background.js key content
with open(os.path.join(base, 'background.js')) as f:
    bg = f.read()
assert 'declarativeNetRequest' in bg, 'declarativeNetRequest missing from background.js'
assert 'sidePanel' in bg, 'sidePanel missing from background.js'
assert 'clinicea' in bg.lower(), 'clinicea pattern missing from background.js'
assert 'OPEN_LSQ_TAB' in bg, 'Message handler missing from background.js'
print('\nbackground.js: Key functionality verified')
print('  declarativeNetRequest: present')
print('  sidePanel: present')
print('  Clinicea URL detection: present')
print('  Message handlers: present')

if all_ok:
    print('\n=== ALL CHECKS PASSED ===')
else:
    print('\n=== SOME FILES MISSING ===')
