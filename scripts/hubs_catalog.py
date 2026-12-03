"""
MyArk discovery hubs — central, state, arts, film, dance, music, debate, school boards.
Each hub: id, name, url, category, organizer, organizerType, optional js=True for Playwright.
"""

CENTRAL_HUBS = [
    {"id": "cbse-academic", "name": "CBSE Academic Circulars", "url": "https://cbseacademic.nic.in/circulars.html", "category": "creative_writing", "organizer": "CBSE", "organizerType": "Government"},
    {"id": "cbse-main", "name": "CBSE Main Portal", "url": "https://www.cbse.gov.in/", "category": "olympiads", "organizer": "CBSE", "organizerType": "Government"},
    {"id": "education-gov", "name": "Ministry of Education", "url": "https://www.education.gov.in/", "category": "olympiads", "organizer": "Ministry of Education", "organizerType": "Government"},
    {"id": "samagra-shiksha", "name": "Samagra Shiksha", "url": "https://samagra.education.gov.in/", "category": "scholarships", "organizer": "Samagra Shiksha", "organizerType": "Government"},
    {"id": "mygov-innovate", "name": "MyGov Innovate India", "url": "https://innovateindia.mygov.in/", "category": "tech_science", "organizer": "MyGov India (MeitY)", "organizerType": "Government", "js": True},
    {"id": "mygov-quiz", "name": "MyGov Quiz Portal", "url": "https://quiz.mygov.in/", "category": "creative_writing", "organizer": "MyGov India", "organizerType": "Government", "js": True},
    {"id": "mygov-home", "name": "MyGov Contests", "url": "https://www.mygov.in/", "category": "creative_writing", "organizer": "MyGov", "organizerType": "Government", "js": True},
    {"id": "hbcse-olympiads", "name": "HBCSE-TIFR Olympiads", "url": "https://olympiads.hbcse.tifr.res.in/", "category": "olympiads", "organizer": "HBCSE (TIFR)", "organizerType": "Autonomous/Academic"},
    {"id": "iapt-olympiads", "name": "IAPT Science Olympiads", "url": "https://www.iapt.org.in/", "category": "olympiads", "organizer": "IAPT", "organizerType": "Autonomous/Academic"},
    {"id": "mtai-ioqm", "name": "MTA(I) Math Olympiad", "url": "https://www.mtai.org.in/", "category": "olympiads", "organizer": "Mathematics Teachers' Association (India)", "organizerType": "Autonomous/Academic"},
    {"id": "ncert-main", "name": "NCERT Announcements", "url": "https://ncert.nic.in/", "category": "tech_science", "organizer": "NCERT, Govt of India", "organizerType": "Government"},
    {"id": "ciet-ncert", "name": "CIET-NCERT Digital Contests", "url": "https://ciet.ncert.gov.in/", "category": "film_auditions", "organizer": "CIET-NCERT", "organizerType": "Government"},
    {"id": "diksha", "name": "DIKSHA Contests", "url": "https://diksha.gov.in/", "category": "creative_writing", "organizer": "DIKSHA / MoE", "organizerType": "Government", "js": True},
    {"id": "isro-students", "name": "ISRO Student Programs", "url": "https://www.isro.gov.in/", "category": "tech_science", "organizer": "ISRO, Dept of Space", "organizerType": "Government"},
    {"id": "dst-inspire", "name": "DST INSPIRE-MANAK", "url": "https://www.inspireawards-dst.gov.in/", "category": "tech_science", "organizer": "Dept of Science & Technology", "organizerType": "Government", "js": True},
    {"id": "nsp-portal", "name": "National Scholarship Portal", "url": "https://scholarships.gov.in/", "category": "scholarships", "organizer": "National Scholarship Portal", "organizerType": "Government", "js": True},
    {"id": "aim-niti", "name": "Atal Innovation Mission (ATL)", "url": "https://aim.gov.in/", "category": "tech_science", "organizer": "NITI Aayog (AIM)", "organizerType": "Government"},
    {"id": "ccrt-culture", "name": "CCRT Ministry of Culture", "url": "https://ccrtindia.gov.in/", "category": "dance_arts", "organizer": "CCRT, Ministry of Culture", "organizerType": "Government"},
    {"id": "mybharat-youth", "name": "MY Bharat / Youth Affairs", "url": "https://mybharat.gov.in/", "category": "debate_mun", "organizer": "Ministry of Youth Affairs & Sports", "organizerType": "Government", "js": True},
    {"id": "mybharat-events", "name": "MY Bharat Events & Programs", "url": "https://mybharat.gov.in/pages/events", "category": "tech_science", "organizer": "Ministry of Youth Affairs & Sports", "organizerType": "Government", "js": True},
    {"id": "mybharat-quizzes", "name": "MY Bharat Quiz & Challenges", "url": "https://mybharat.gov.in/quizzes/yuva/", "category": "olympiads", "organizer": "Ministry of Youth Affairs & Sports", "organizerType": "Government", "js": True},
    {"id": "mybharat-mega-events", "name": "MY Bharat Mega Events", "url": "https://mybharat.gov.in/mega_events", "category": "debate_mun", "organizer": "Ministry of Youth Affairs & Sports", "organizerType": "Government", "js": True},
    {"id": "sih-mic", "name": "Smart India Hackathon (SIH)", "url": "https://www.sih.gov.in/", "category": "tech_science", "organizer": "Ministry of Education Innovation Cell", "organizerType": "Government", "js": True},
    {"id": "mic-innovation", "name": "MoE Innovation Cell (MIC)", "url": "https://mic.gov.in/", "category": "tech_science", "organizer": "Ministry of Education", "organizerType": "Government", "js": True},
    {"id": "startupindia-challenges", "name": "Startup India Challenges", "url": "https://www.startupindia.gov.in/content/sih/en/ams-application/challenge.html", "category": "tech_science", "organizer": "DPIIT / Startup India", "organizerType": "Government", "js": True},
    {"id": "nvshq", "name": "Navodaya Vidyalaya", "url": "https://navodaya.gov.in/", "category": "olympiads", "organizer": "Navodaya Vidyalaya Samiti", "organizerType": "Government"},
    {"id": "kvs", "name": "Kendriya Vidyalaya Sangathan", "url": "https://kvsangathan.nic.in/", "category": "olympiads", "organizer": "KVS", "organizerType": "Government"},
    {"id": "nios", "name": "NIOS", "url": "https://www.nios.ac.in/", "category": "scholarships", "organizer": "NIOS", "organizerType": "Government"},
    {"id": "bal-shree", "name": "Bal Shree / NCERT Talent", "url": "https://ncert.nic.in/balshree.php", "category": "creative_writing", "organizer": "NCERT Bal Shree", "organizerType": "Government"},
]

STATE_HUBS = [
    # Existing strong portals
    {"id": "mahadbt", "name": "MahaDBT (Maharashtra)", "url": "https://mahadbt.maharashtra.gov.in/", "category": "scholarships", "organizer": "Govt of Maharashtra", "organizerType": "Government", "js": True},
    {"id": "maha-scert", "name": "Maharashtra SCERT", "url": "https://www.maa.ac.in/", "category": "olympiads", "organizer": "Maharashtra SCERT", "organizerType": "Government"},
    {"id": "karnataka-ssp", "name": "SSP (Karnataka)", "url": "https://ssp.postmatric.karnataka.gov.in/", "category": "scholarships", "organizer": "Govt of Karnataka", "organizerType": "Government", "js": True},
    {"id": "karnataka-schooledu", "name": "Karnataka School Education", "url": "https://schooleducation.kar.nic.in/", "category": "olympiads", "organizer": "Govt of Karnataka", "organizerType": "Government"},
    {"id": "up-scholarship", "name": "UP Scholarship Portal", "url": "https://scholarship.up.gov.in/", "category": "scholarships", "organizer": "Govt of Uttar Pradesh", "organizerType": "Government", "js": True},
    {"id": "up-basic", "name": "UP Basic Education", "url": "https://basiceducation.up.gov.in/", "category": "olympiads", "organizer": "Govt of Uttar Pradesh", "organizerType": "Government"},
    {"id": "wb-oasis", "name": "WB Oasis", "url": "https://oasis.gov.in/", "category": "scholarships", "organizer": "Govt of West Bengal", "organizerType": "Government", "js": True},
    {"id": "wb-school", "name": "West Bengal School Education", "url": "https://banglarshiksha.wb.gov.in/", "category": "olympiads", "organizer": "Govt of West Bengal", "organizerType": "Government"},
    {"id": "gujarat-digital", "name": "Digital Gujarat", "url": "https://www.digitalgujarat.gov.in/", "category": "scholarships", "organizer": "Govt of Gujarat", "organizerType": "Government", "js": True},
    {"id": "gujarat-seb", "name": "Gujarat Secondary Education", "url": "https://www.gseb.org/", "category": "olympiads", "organizer": "Gujarat Board", "organizerType": "Government"},
    {"id": "rajasthan-sje", "name": "Rajasthan SJE", "url": "https://sje.rajasthan.gov.in/", "category": "scholarships", "organizer": "Govt of Rajasthan", "organizerType": "Government"},
    {"id": "rajasthan-edu", "name": "Rajasthan Education", "url": "https://education.rajasthan.gov.in/", "category": "olympiads", "organizer": "Govt of Rajasthan", "organizerType": "Government"},
    {"id": "istart-rajasthan", "name": "iStart Rajasthan (Startup Quest)", "url": "https://istart.rajasthan.gov.in/", "category": "tech_science", "organizer": "Dept of IT&C, Govt of Rajasthan", "organizerType": "Government", "js": True},
    {"id": "ksum-kerala", "name": "Kerala Startup Mission", "url": "https://startupmission.kerala.gov.in/", "category": "tech_science", "organizer": "Govt of Kerala", "organizerType": "Government", "js": True},
    {"id": "tn-startuptn", "name": "StartupTN (Tamil Nadu)", "url": "https://www.startuptn.in/", "category": "tech_science", "organizer": "Govt of Tamil Nadu", "organizerType": "Government", "js": True},
    {"id": "tsic-telangana", "name": "Telangana State Innovation Cell", "url": "https://teamtsic.telangana.gov.in/", "category": "tech_science", "organizer": "Govt of Telangana", "organizerType": "Government", "js": True},
    {"id": "msins-maharashtra", "name": "Maharashtra State Innovation Society", "url": "https://msins.in/", "category": "tech_science", "organizer": "Govt of Maharashtra", "organizerType": "Government", "js": True},
    {"id": "mp-scholarship", "name": "MP Scholarship Portal", "url": "https://scholarshipportal.mp.nic.in/", "category": "scholarships", "organizer": "Govt of Madhya Pradesh", "organizerType": "Government", "js": True},
    {"id": "mp-edu", "name": "MP School Education", "url": "https://educationportal.mp.gov.in/", "category": "olympiads", "organizer": "Govt of Madhya Pradesh", "organizerType": "Government"},
    {"id": "odisha-state", "name": "Odisha State Scholarship", "url": "https://scholarship.odisha.gov.in/", "category": "scholarships", "organizer": "Govt of Odisha", "organizerType": "Government", "js": True},
    {"id": "kerala-egrantz", "name": "Kerala e-Grantz", "url": "https://egrantz.kerala.gov.in/", "category": "scholarships", "organizer": "Govt of Kerala", "organizerType": "Government", "js": True},
    {"id": "kerala-education", "name": "Kerala General Education", "url": "https://education.kerala.gov.in/", "category": "olympiads", "organizer": "Govt of Kerala", "organizerType": "Government"},
    {"id": "telangana-epass", "name": "Telangana ePASS", "url": "https://telanganaepass.cgg.gov.in/", "category": "scholarships", "organizer": "Govt of Telangana", "organizerType": "Government", "js": True},
    {"id": "ap-jnanabhumi", "name": "AP Jnanabhumi", "url": "https://jnanabhumi.ap.gov.in/", "category": "scholarships", "organizer": "Govt of Andhra Pradesh", "organizerType": "Government", "js": True},
    {"id": "delhi-edistrict", "name": "Delhi e-District", "url": "https://edistrict.delhigovt.nic.in/", "category": "scholarships", "organizer": "Govt of NCT Delhi", "organizerType": "Government", "js": True},
    {"id": "delhi-doe", "name": "Delhi Directorate of Education", "url": "https://www.edudel.nic.in/", "category": "olympiads", "organizer": "DoE Delhi", "organizerType": "Government"},
    {"id": "haryana-scholar", "name": "Har-Chhatravritti", "url": "https://harchhatravritti.highereduhry.ac.in/", "category": "scholarships", "organizer": "Govt of Haryana", "organizerType": "Government", "js": True},
    {"id": "jharkhand-ekalyan", "name": "e-Kalyan Jharkhand", "url": "https://ekalyan.cgg.gov.in/", "category": "scholarships", "organizer": "Govt of Jharkhand", "organizerType": "Government", "js": True},
    {"id": "bihar-pms", "name": "Bihar Scholarship", "url": "https://pmsonline.bih.nic.in/", "category": "scholarships", "organizer": "Govt of Bihar", "organizerType": "Government", "js": True},
    {"id": "assam-dhe", "name": "Assam Higher/School Ed", "url": "https://directorateofhighereducation.assam.gov.in/", "category": "scholarships", "organizer": "Govt of Assam", "organizerType": "Government"},
    {"id": "tn-schools", "name": "Tamil Nadu Schools", "url": "https://tnschools.gov.in/", "category": "scholarships", "organizer": "Govt of Tamil Nadu", "organizerType": "Government"},
    {"id": "tn-dge", "name": "TN Directorate of Govt Exams", "url": "https://dge.tn.gov.in/", "category": "olympiads", "organizer": "Govt of Tamil Nadu", "organizerType": "Government"},
    {"id": "uk-scholarships", "name": "Uttarakhand Scholarships", "url": "https://scholarships.uk.gov.in/", "category": "scholarships", "organizer": "Govt of Uttarakhand", "organizerType": "Government", "js": True},
    # Additional states / UTs
    {"id": "punjab-scholarship", "name": "Punjab Scholarships", "url": "https://www.scholarships.punjab.gov.in/", "category": "scholarships", "organizer": "Govt of Punjab", "organizerType": "Government", "js": True},
    {"id": "punjab-edu", "name": "Punjab School Education", "url": "https://www.ssapunjab.org/", "category": "olympiads", "organizer": "SSA Punjab", "organizerType": "Government"},
    {"id": "hp-scholarship", "name": "Himachal Scholarships", "url": "https://hpepass.cgg.gov.in/", "category": "scholarships", "organizer": "Govt of Himachal Pradesh", "organizerType": "Government", "js": True},
    {"id": "cg-scholarship", "name": "Chhattisgarh Scholarships", "url": "https://ekyc.cg.nic.in/", "category": "scholarships", "organizer": "Govt of Chhattisgarh", "organizerType": "Government", "js": True},
    {"id": "goa-dhe", "name": "Goa Education", "url": "https://www.education.goa.gov.in/", "category": "scholarships", "organizer": "Govt of Goa", "organizerType": "Government"},
    {"id": "jk-scholarship", "name": "J&K Scholarships", "url": "https://jk.gov.in/", "category": "scholarships", "organizer": "UT of J&K", "organizerType": "Government"},
    {"id": "manipur-edu", "name": "Manipur Education", "url": "https://manipureducation.gov.in/", "category": "olympiads", "organizer": "Govt of Manipur", "organizerType": "Government"},
    {"id": "meghalaya-edu", "name": "Meghalaya Education", "url": "https://megeducation.gov.in/", "category": "olympiads", "organizer": "Govt of Meghalaya", "organizerType": "Government"},
    {"id": "mizoram-edu", "name": "Mizoram School Education", "url": "https://schooleducation.mizoram.gov.in/", "category": "olympiads", "organizer": "Govt of Mizoram", "organizerType": "Government"},
    {"id": "nagaland-edu", "name": "Nagaland School Education", "url": "https://education.nagaland.gov.in/", "category": "olympiads", "organizer": "Govt of Nagaland", "organizerType": "Government"},
    {"id": "tripura-edu", "name": "Tripura Education", "url": "https://schooleducation.tripura.gov.in/", "category": "olympiads", "organizer": "Govt of Tripura", "organizerType": "Government"},
    {"id": "sikkim-edu", "name": "Sikkim Education", "url": "https://sikkim.gov.in/departments/education-department", "category": "olympiads", "organizer": "Govt of Sikkim", "organizerType": "Government"},
    {"id": "arunachal-edu", "name": "Arunachal Education", "url": "https://education.arunachal.gov.in/", "category": "olympiads", "organizer": "Govt of Arunachal Pradesh", "organizerType": "Government"},
    {"id": "puducherry-edu", "name": "Puducherry Education", "url": "https://schooledn.py.gov.in/", "category": "olympiads", "organizer": "UT of Puducherry", "organizerType": "Government"},
    {"id": "ladakh-edu", "name": "Ladakh Education", "url": "https://ladakh.nic.in/", "category": "olympiads", "organizer": "UT of Ladakh", "organizerType": "Government"},
]

ARTS_FILM_DANCE_MUSIC_HUBS = [
    {"id": "cfsi", "name": "Children's Film Society India", "url": "https://www.cfsindia.org/", "category": "film_auditions", "organizer": "CFSI / Ministry of I&B", "organizerType": "Government"},
    {"id": "nfaie", "name": "National Film Archive / Festival", "url": "https://www.nfaipune.gov.in/", "category": "film_auditions", "organizer": "NFAI", "organizerType": "Government"},
    {"id": "films-division", "name": "Films Division India", "url": "https://filmsdivision.org/", "category": "film_auditions", "organizer": "Films Division", "organizerType": "Government"},
    {"id": "sciff", "name": "SCIFF / School Cinema", "url": "https://www.schoolcinema.net/", "category": "film_auditions", "organizer": "LXL Ideas / School Cinema", "organizerType": "Private/Foundation"},
    {"id": "nffty", "name": "NFFTY Youth Film", "url": "https://www.nffty.org/", "category": "film_auditions", "organizer": "NFFTY", "organizerType": "International"},
    {"id": "dwc-india", "name": "Dance World Cup India", "url": "https://www.danceworldcup.in/", "category": "dance_arts", "organizer": "Dance World Cup India", "organizerType": "International", "js": True},
    {"id": "wod-india", "name": "World of Dance India", "url": "https://www.worldofdance.com/", "category": "dance_arts", "organizer": "World of Dance", "organizerType": "International", "js": True},
    {"id": "hhi-india", "name": "Hip Hop International India", "url": "https://www.hiphopinternational.com/", "category": "dance_arts", "organizer": "HHI", "organizerType": "International", "js": True},
    {"id": "sangeet-natak", "name": "Sangeet Natak Akademi", "url": "https://www.sangeetnatak.gov.in/", "category": "music_theatre", "organizer": "Sangeet Natak Akademi", "organizerType": "Government"},
    {"id": "lalit-kala", "name": "Lalit Kala Akademi", "url": "https://lalitkala.gov.in/", "category": "creative_writing", "organizer": "Lalit Kala Akademi", "organizerType": "Government"},
    {"id": "sahitya", "name": "Sahitya Akademi", "url": "https://sahitya-akademi.gov.in/", "category": "creative_writing", "organizer": "Sahitya Akademi", "organizerType": "Government"},
    {"id": "spicmacay", "name": "SPIC MACAY", "url": "https://spicmacay.org/", "category": "music_theatre", "organizer": "SPIC MACAY", "organizerType": "Private/Foundation"},
    {"id": "trinity-india", "name": "Trinity College London India", "url": "https://www.trinitycollege.com/", "category": "music_theatre", "organizer": "Trinity College London", "organizerType": "International", "js": True},
    {"id": "abrsm", "name": "ABRSM Graded Exams", "url": "https://www.abrsm.org/", "category": "music_theatre", "organizer": "ABRSM", "organizerType": "International", "js": True},
    {"id": "culture-ministry", "name": "Ministry of Culture Schemes", "url": "https://www.indiaculture.gov.in/", "category": "dance_arts", "organizer": "Ministry of Culture", "organizerType": "Government"},
    {"id": "kala-utsav", "name": "Kala Utsav", "url": "https://kalautsav.education.gov.in/", "category": "dance_arts", "organizer": "Ministry of Education", "organizerType": "Government", "js": True},
    {"id": "neert-arts", "name": "NCERT Arts Education", "url": "https://ncert.nic.in/departments/nie/deaa/index.php", "category": "creative_writing", "organizer": "NCERT DEAA", "organizerType": "Government"},
    {"id": "british-council-in", "name": "British Council India Creative", "url": "https://www.britishcouncil.in/", "category": "creative_writing", "organizer": "British Council India", "organizerType": "International", "js": True},
    {"id": "alliance-fr", "name": "Alliance Française India", "url": "https://afindia.org/", "category": "creative_writing", "organizer": "Alliance Française", "organizerType": "International"},
    {"id": "goethe-india", "name": "Goethe-Institut India", "url": "https://www.goethe.de/ins/in/en/index.html", "category": "creative_writing", "organizer": "Goethe-Institut", "organizerType": "International", "js": True},
    {"id": "nyf-india", "name": "National Youth Festival", "url": "https://yas.nic.in/", "category": "dance_arts", "organizer": "Ministry of Youth Affairs", "organizerType": "Government"},
    {"id": "prasar", "name": "Prasar Bharati / DD", "url": "https://prasarbharati.gov.in/", "category": "film_auditions", "organizer": "Prasar Bharati", "organizerType": "Government"},
]

DEBATE_MUN_TECH_HUBS = [
    {"id": "hmun-india", "name": "Harvard MUN India", "url": "https://www.hmunindia.org/", "category": "debate_mun", "organizer": "HMUN India", "organizerType": "International", "js": True},
    {"id": "wsc", "name": "World Scholar's Cup", "url": "https://www.worldscholarscup.org/", "category": "debate_mun", "organizer": "World Scholar's Cup", "organizerType": "International", "js": True},
    {"id": "oxford-union-schools", "name": "Oxford Schools Debating", "url": "https://www.oxford-union.org/", "category": "debate_mun", "organizer": "Oxford Union", "organizerType": "International"},
    {"id": "idl", "name": "Indian Debating League", "url": "https://www.indiandebatingleague.com/", "category": "debate_mun", "organizer": "IDL", "organizerType": "Private/Foundation", "js": True},
    {"id": "sof", "name": "SOF Olympiads", "url": "https://sofworld.org/", "category": "olympiads", "organizer": "Science Olympiad Foundation", "organizerType": "Private/Foundation", "js": True},
    {"id": "silverzone", "name": "Silverzone Olympiads", "url": "https://www.silverzone.org/", "category": "olympiads", "organizer": "Silverzone", "organizerType": "Private/Foundation"},
    {"id": "crest", "name": "CREST Olympiads", "url": "https://www.crestolympiads.com/", "category": "olympiads", "organizer": "CREST", "organizerType": "Private/Foundation", "js": True},
    {"id": "unified", "name": "Unified Council", "url": "https://www.unifiedcouncil.com/", "category": "olympiads", "organizer": "Unified Council", "organizerType": "Private/Foundation"},
    {"id": "iris-fair", "name": "IRIS National Fair", "url": "https://www.irisnationalfair.org/", "category": "tech_science", "organizer": "IRIS / Intel", "organizerType": "Private/Foundation"},
    {"id": "isef", "name": "Regeneron ISEF", "url": "https://www.societyforscience.org/isef/", "category": "tech_science", "organizer": "Society for Science", "organizerType": "International", "js": True},
    {"id": "breakthrough", "name": "Breakthrough Junior Challenge", "url": "https://breakthroughjuniorchallenge.org/", "category": "tech_science", "organizer": "Breakthrough Prize", "organizerType": "International", "js": True},
    {"id": "conrad", "name": "Conrad Challenge", "url": "https://www.conradchallenge.org/", "category": "tech_science", "organizer": "Conrad Foundation", "organizerType": "International", "js": True},
    {"id": "genius-olympiad", "name": "GENIUS Olympiad", "url": "https://geniusolympiad.org/", "category": "tech_science", "organizer": "GENIUS Olympiad", "organizerType": "International"},
    {"id": "tata-building", "name": "Tata Building India", "url": "https://www.tatabuildingindia.com/", "category": "creative_writing", "organizer": "Tata Group", "organizerType": "Private/Foundation", "js": True},
    {"id": "doodle-google", "name": "Doodle for Google India", "url": "https://doodles.google/doodle-for-google/", "category": "creative_writing", "organizer": "Google", "organizerType": "International", "js": True},
    {"id": "reliance-schol", "name": "Reliance Foundation Scholarships", "url": "https://www.scholarships.reliancefoundation.org/", "category": "scholarships", "organizer": "Reliance Foundation", "organizerType": "Private/Foundation", "js": True},
    {"id": "vidyasaarathi", "name": "Vidyasaarathi", "url": "https://www.vidyasaarathi.co.in/", "category": "scholarships", "organizer": "Vidyasaarathi / NSDL", "organizerType": "Private/Foundation", "js": True},
]


def all_hubs(include_central=True, include_states=True, include_arts=True, include_debate_tech=True):
    hubs = []
    if include_central:
        hubs.extend(CENTRAL_HUBS)
    if include_states:
        hubs.extend(STATE_HUBS)
    if include_arts:
        hubs.extend(ARTS_FILM_DANCE_MUSIC_HUBS)
    if include_debate_tech:
        hubs.extend(DEBATE_MUN_TECH_HUBS)
    # de-dupe by id
    seen = set()
    unique = []
    for hub in hubs:
        if hub["id"] in seen:
            continue
        seen.add(hub["id"])
        unique.append(hub)
    return unique


def hub_stats():
    all_h = all_hubs()
    return {
        "total": len(all_h),
        "central": len(CENTRAL_HUBS),
        "states": len(STATE_HUBS),
        "arts": len(ARTS_FILM_DANCE_MUSIC_HUBS),
        "debate_tech": len(DEBATE_MUN_TECH_HUBS),
        "playwright_flagged": sum(1 for h in all_h if h.get("js")),
    }


if __name__ == "__main__":
    s = hub_stats()
    print(f"Hubs ready: {s['total']} (central {s['central']}, state {s['states']}, arts {s['arts']}, debate/tech {s['debate_tech']})")
    print(f"Playwright-flagged: {s['playwright_flagged']}")
