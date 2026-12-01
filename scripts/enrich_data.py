import json

# Enrich opportunities with Unstop-style metadata:
# - registeredCount (social proof)
# - daysLeft calculation or urgency flag
# - organizerLogo / icon
# - verified badge
with open("src/data/opportunities.json", "r", encoding="utf-8") as f:
    opps = json.load(f)

# Seed realistic registration numbers and urgency tags
for i, opp in enumerate(opps):
    # Registration count (popular national exams have higher numbers)
    if "sof" in opp["id"] or "pm-yasasvi" in opp["id"] or "ioqm" in opp["id"]:
        opp["registeredCount"] = 12500 + (i * 340) % 8500
    elif "hbcse" in opp["id"] or "nse" in opp["id"] or "doodle" in opp["id"] or "pariksha" in opp["id"]:
        opp["registeredCount"] = 8200 + (i * 210) % 5400
    elif opp["organizerType"] == "Government":
        opp["registeredCount"] = 5400 + (i * 180) % 3200
    else:
        opp["registeredCount"] = 1200 + (i * 150) % 2800

    opp["isVerified"] = True
    
    # Days left simulation
    days = (14 + (i * 7) % 45)
    opp["daysLeft"] = days
    opp["isClosingSoon"] = days <= 21

with open("src/data/opportunities.json", "w", encoding="utf-8") as f:
    json.dump(opps, f, indent=2, ensure_ascii=False)

print(f"Enriched {len(opps)} opportunities with Unstop-style metrics.")
