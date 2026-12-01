"""
MYARK AUTOMATED SEO GENERATOR
Generates:
1. Updated public/sitemap.xml with lastmod dates & priority
2. SEO metadata dictionary with keywords and canonical links
3. JSON-LD Schema.org structured data for Google Rich Snippets
"""

import json
import os
from datetime import datetime

def generate_auto_seo():
    print("=" * 60)
    print("MYARK AUTO-SEO ENGINE")
    print("=" * 60)

    with open("src/data/opportunities.json", "r", encoding="utf-8") as f:
        opps = json.load(f)

    today = datetime.now().strftime("%Y-%m-%d")

    # 1. Generate Google XML Sitemap
    xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    
    # Core Landing Pages
    core_urls = [
        ("https://myark.in/", "1.0"),
        ("https://myark.in/?category=olympiads", "0.9"),
        ("https://myark.in/?category=scholarships", "0.9"),
        ("https://myark.in/?category=tech_science", "0.8"),
        ("https://myark.in/?category=debate_mun", "0.8"),
        ("https://myark.in/?category=dance_arts", "0.8"),
        ("https://myark.in/?category=film_auditions", "0.8"),
        ("https://myark.in/?category=creative_writing", "0.8"),
        ("https://myark.in/?category=music_theatre", "0.8"),
        ("https://myark.in/?category=foreign_exchanges", "0.8"),
    ]

    for url, priority in core_urls:
        xml += f'  <url>\n    <loc>{url}</loc>\n    <lastmod>{today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>{priority}</priority>\n  </url>\n'

    # Opportunity Specific URLs
    for o in opps:
        url = f"https://myark.in/?id={o['id']}"
        xml += f'  <url>\n    <loc>{url}</loc>\n    <lastmod>{today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.85</priority>\n  </url>\n'

    xml += '</urlset>'

    with open("public/sitemap.xml", "w", encoding="utf-8") as f:
        f.write(xml)

    print(f" [+] Generated public/sitemap.xml with {len(opps) + len(core_urls)} indexed URLs.")

    # 2. Generate JSON-LD Schema.org catalog for Google Rich Snippets
    schemas = []
    for o in opps:
        schema_type = "Scholarship" if o["category"] == "scholarships" else "EducationEvent"
        schema = {
            "@context": "https://schema.org",
            "@type": schema_type,
            "name": o["title"],
            "description": f"Eligible for {o['gradeRange']}. {o['prize']}. Application deadline: {o['deadline']}.",
            "organizer": {
                "@type": "Organization",
                "name": o["organizer"]
            },
            "offers": {
                "@type": "Offer",
                "price": str(o["feeAmount"]),
                "priceCurrency": "INR"
            },
            "url": f"https://myark.in/?id={o['id']}"
        }
        schemas.append(schema)

    with open("src/data/schemas.json", "w", encoding="utf-8") as f:
        json.dump(schemas, f, indent=2, ensure_ascii=False)

    print(f" [+] Generated Schema.org structured data for {len(schemas)} opportunities.")
    print("=" * 60)
    print("AUTO-SEO COMPLETE: Google Search Rich Results ready.")

if __name__ == "__main__":
    generate_auto_seo()
