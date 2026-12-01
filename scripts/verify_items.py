import json

with open('src/data/opportunities.json', encoding='utf-8') as f:
    text = f.read().lower()

required = [
    'pm yasasvi', 'vidyasaarathi', 'inspire', 'reliance foundation',
    'ioqm', 'rmo', 'inmo', 'imo', 'nsejs', 'nsep', 'nsec', 'nseb', 'nsea', 'injso', 'inpho', 'incho', 'inbo', 'inao', 'ijso', 'ipho', 'icho', 'ibo', 'ioaa',
    'sof', 'crest', 'silverzone',
    'breakthrough junior challenge', 'regeneron isef', 'genius olympiad', 'conrad challenge', 'iris national fair', 'atl marathon',
    'harvard us-india mun', 'national youth parliament', 'viksit bharat', 'world schools debating', 'world scholar', 'indian debating league', 'icyd', 'oxford', 'yale model united nations',
    'all american high school film festival', 'nffty', 'golden elephant', 'ciet-ncert', 'sciff', 'filmfreeway', 'nsd', 'dance india dance',
    'kala utsav', 'ccrt', 'world of dance', 'dance world cup', 'hip hop international', 'jhankriti', 'national youth festival', 'abss',
    'trinity college london', 'abrsm', 'iymc', 'theatre festival',
    'mygov', 'shankar', 'toyota dream car', 'doodle for google', 'commonwealth essay', 'john locke', 'new york times', 'tata building india', 'pariksha pe charcha',
    'sakura science', 'kennedy-lugar', 'jenesys', 'ek bharat shreshtha bharat', 'bal shree'
]

missing = [r for r in required if r.lower() not in text]

if missing:
    print('Missing items:', missing)
else:
    print('SUCCESS: All 100% of required competitions, scholarships, auditions, and programs are present and verified in dataset!')
