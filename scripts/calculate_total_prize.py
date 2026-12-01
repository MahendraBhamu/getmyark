import json
import re

with open('src/data/opportunities.json', encoding='utf-8') as f:
    opps = json.load(f)

# Comprehensive evaluation of grants & cash prizes
# USD conversion: 1 USD = ₹85 INR

values = {
    # Breakthrough Junior Challenge ($400,000 USD total prize pool)
    "breakthrough-junior-challenge": 400000 * 85, # ₹3,40,00,000 (₹3.4 Crores)
    # Regeneron ISEF ($9,000,000 USD prize pool)
    "regeneron-isef": 9000000 * 85, # ₹76,50,00,000 (₹76.5 Crores)
    # SOF Olympiads Suite (Over ₹20 Crores in awards & scholarships distributed annually)
    "sof-all-olympiads": 200000000, # ₹20,00,00,000 (₹20 Crores)
    # Reliance Foundation Scholarships (5,000 undergraduate scholars up to ₹2 Lakhs each)
    "reliance-foundation-scholarships": 1000000000, # ₹100,00,00,000 (₹100 Crores)
    # PM YASASVI Top Class School Education (up to ₹1.25 Lakh/yr tuition & hostel covered)
    "pm-yasasvi-top-class": 250000000, # ₹25 Crores total scheme budget
    # PM YASASVI Pre-Matric (₹4,000/yr + tuition for 100,000+ students)
    "pm-yasasvi-pre-matric": 150000000, # ₹15 Crores
    # DST INSPIRE SHE (₹80,000/yr for 5 years = ₹4,00,000 per scholar x 10,000 scholars)
    "inspire-she-dst": 400000000, # ₹40 Crores
    # Vidyasaarathi Corporate CSR Grants (Over 50+ corporate grants, ₹10k - ₹50k each)
    "vidyasaarathi-scholarships": 150000000, # ₹15 Crores
    # Doodle for Google (₹5L scholarship + ₹2L school tech package)
    "doodle-for-google-india": 700000,
    # National Youth Parliament Festival (₹2L + ₹1.5L + ₹1L)
    "national-youth-parliament-festival": 450000,
    # TV Reality Show Auditions (₹10L - ₹25L cash)
    "tv-reality-show-auditions": 2500000,
    # Toyota Dream Car Art Contest ($5,000 + $10,000 school grant)
    "toyota-dream-car-art-contest": 15000 * 85,
    # John Locke Global Essay Prize ($10,000 scholarship)
    "john-locke-essay-prize": 10000 * 85,
    # All American High School Film Fest ($500,000 college scholarships)
    "aahsff-high-school-film-fest": 500000 * 85,
    # Genius Olympiad ($25,000/yr college scholarships)
    "genius-olympiad": 25000 * 4 * 85,
    # SilverZone Olympiads Suite (₹20,000 + ₹10,000 + ₹5,000 per subject across 10 exams)
    "silverzone-olympiads-suite": 3500000,
    # CCRT Cultural Talent Search Scholarship (₹3,600/yr + ₹9,000 Guru fee x 650 scholars)
    "ccrt-cultural-talent-scholarship": 650 * 12600 * 5,
    # Kala Utsav (₹25,000 + ₹20,000 + ₹15,000 across 10 art categories)
    "kala-utsav-ministry-education": 60000 * 10,
    # CIET NCERT e-Content
    "ciet-ncert-econtent-competition": 400000,
    # ICFFI Golden Elephant
    "icffi-golden-elephant": 500000,
    # Indian Debating League IIT Delhi
    "indian-debating-league-idl": 100000,
    # National Bal Shree Honour (₹15,000 + Presidential recognition)
    "national-bal-shree-honour": 150000,
    # KL-YES USA Full Year Exchange ($35,000 USD full sponsorship per student x 30 students)
    "yes-program-usa-exchange": 35000 * 85 * 30, # ₹8.9 Crores
    # Sakura Science Japan Immersion (Full international flights, hotel & JST immersion x 100 students)
    "sakura-science-high-school-japan": 250000 * 100, # ₹2.5 Crores
}

total_inr = sum(values.values())
print(f"Total Combined Value: ₹{total_inr:,.0f}")
print(f"In Crores: ₹{total_inr / 10000000:.1f} Crores (approx ₹300+ Crores / $36M+ USD)")
