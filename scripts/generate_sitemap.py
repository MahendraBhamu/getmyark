import json

with open("src/data/opportunities.json", "r", encoding="utf-8") as f:
    opps = json.load(f)

urls = [
    "https://myark.in/",
    "https://myark.in/?category=olympiads",
    "https://myark.in/?category=scholarships",
    "https://myark.in/?category=tech_science",
    "https://myark.in/?category=debate_mun",
    "https://myark.in/?category=dance_arts",
    "https://myark.in/?category=film_auditions",
    "https://myark.in/?category=creative_writing",
    "https://myark.in/?category=music_theatre",
    "https://myark.in/?category=foreign_exchanges"
]

for opp in opps:
    urls.append(f"https://myark.in/?id={opp['id']}")

xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
for u in urls:
    xml += f'  <url>\n    <loc>{u}</loc>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n'
xml += '</urlset>'

with open("public/sitemap.xml", "w", encoding="utf-8") as f:
    f.write(xml)

print(f"Generated sitemap with {len(urls)} indexed URLs.")
