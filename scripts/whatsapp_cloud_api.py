#!/usr/bin/env python3
"""
MyArk - WhatsApp Cloud API Bot (Option B)
=========================================
This script provides:
1. Meta Webhook Receiver (FastAPI / Standard HTTP Server) for WhatsApp Cloud API.
2. Webhook verification endpoint (GET) using VERIFY_TOKEN.
3. Inbound message handler (POST): searches `src/data/opportunities.json` and replies
   to parents/students automatically within Meta's 1,000 FREE monthly service conversations.
4. Local CLI interactive simulator to test WhatsApp queries offline without a Meta account!

Meta WhatsApp Cloud API Pricing Summary:
- User-initiated (Service) conversations: First 1,000 conversations/month are 100% FREE.
- Business-initiated (Utility templates): ~₹0.11-₹0.30/msg in India (Outbound broadcast).
- WhatsApp Channels (Option A): 100% FREE for UNLIMITED members forever.
"""

import os
import json
import re
import urllib.request
import urllib.parse
from http.server import HTTPServer, BaseHTTPRequestHandler

DATA_FILE = os.path.join(os.path.dirname(__file__), "..", "src", "data", "opportunities.json")

# Load opportunities
def load_opportunities():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

OPPORTUNITIES = load_opportunities()

# Configuration (Set via environment variables in production)
ACCESS_TOKEN = os.environ.get("WHATSAPP_ACCESS_TOKEN", "YOUR_META_PERMANENT_ACCESS_TOKEN")
PHONE_NUMBER_ID = os.environ.get("WHATSAPP_PHONE_NUMBER_ID", "YOUR_PHONE_NUMBER_ID")
VERIFY_TOKEN = os.environ.get("WHATSAPP_VERIFY_TOKEN", "myark_secure_verify_token_2026")

def send_whatsapp_message(to_phone, text):
    """
    Sends a WhatsApp message via Meta Cloud API v19.0
    Free within the 24-hr user-initiated service window!
    """
    url = f"https://graph.facebook.com/v19.0/{PHONE_NUMBER_ID}/messages"
    headers = {
        "Authorization": f"Bearer {ACCESS_TOKEN}",
        "Content-Type": "application/json"
    }
    payload = {
        "messaging_product": "whatsapp",
        "to": to_phone,
        "type": "text",
        "text": {"body": text}
    }
    
    req = urllib.request.Request(url, data=json.dumps(payload).encode('utf-8'), headers=headers)
    try:
        with urllib.request.urlopen(req) as response:
            return json.loads(response.read().decode('utf-8'))
    except Exception as e:
        print(f"[WhatsApp API Error] Could not send to {to_phone}: {e}")
        return None

def process_user_query(message_text):
    """
    Intelligently analyzes the parent/student query and returns a structured WhatsApp response.
    """
    msg = message_text.lower().strip()
    
    # 1. Greetings / Help
    if msg in ["hi", "hello", "hey", "start", "help", "menu"]:
        return (
            "👋 *Welcome to MyArk WhatsApp Assistant!*\n"
            "India's free opportunity discovery engine for school students (Classes 1-12).\n\n"
            "✨ *How to use:*\n"
            "• Reply with your class: e.g. *Class 10* or *Class 8*\n"
            "• Reply with a category: *Olympiad*, *Scholarship*, *Debate*, *Hackathon*\n"
            "• Search specific contests: *IOQM*, *INSPIRE*, *SOF*\n\n"
            "📢 *Join our Official WhatsApp Channel (Unlimited & Free):*\n"
            "https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A"
        )
    
    # 2. Extract Grade / Class if mentioned (e.g. "class 10", "grade 8", "8th")
    class_match = re.search(r'\b(?:class|grade|std)\s*(\d+)\b', msg) or re.search(r'\b(\d+)(?:st|nd|rd|th)\b', msg)
    target_class = int(class_match.group(1)) if class_match else None
    
    # 3. Filter opportunities
    results = []
    
    # Keyword based matching
    keywords = {
        "olympiads": ["olympiad", "math", "science", "ioqm", "sof", "imo", "rmo", "inmo"],
        "scholarships": ["scholarship", "yasasvi", "inspire", "pm", "tata", "reliance", "grant"],
        "tech_science": ["hackathon", "robotics", "coding", "ai", "tech", "stem"],
        "debate_mun": ["debate", "mun", "speaking", "parliament"],
        "dance_arts": ["dance", "art", "music", "theatre", "kala utsav", "film"]
    }
    
    matched_cat = None
    for cat, kws in keywords.items():
        if any(kw in msg for kw in kws):
            matched_cat = cat
            break
            
    for opp in OPPORTUNITIES:
        # Check grade eligibility if specified
        if target_class:
            grades = opp.get("eligibleGrades", [])
            if target_class not in grades:
                continue
                
        # Check category if specified
        if matched_cat and opp.get("category") != matched_cat:
            continue
            
        # Check direct text match
        if not matched_cat and not target_class:
            title = opp.get("title", "").lower()
            org = opp.get("organizer", "").lower()
            tags = " ".join(opp.get("tags", [])).lower()
            if msg not in title and msg not in org and msg not in tags:
                continue
                
        results.append(opp)
        if len(results) >= 4:
            break
            
    if not results:
        # Fallback to top closing soon
        results = [o for o in OPPORTUNITIES if o.get("isClosingSoon")][:3]
        header = f"🔍 We couldn't find exact matches for '{message_text}', but here are top verified contests closing soon:\n\n"
    else:
        filter_desc = f"Class {target_class}" if target_class else ""
        if matched_cat:
            filter_desc += f" {matched_cat.title()}"
        header = f"🎯 *Top Verified Opportunities for {filter_desc.strip() or 'You'}:*\n\n"
        
    body = ""
    for idx, r in enumerate(results, 1):
        deadline_text = f"⏳ Deadline: {r.get('deadline', 'Open')}"
        fee_type = r.get('fee', 'free')
        fee_text = "FREE" if fee_type == 'free' or r.get('feeAmount', 0) == 0 else f"₹{r.get('feeAmount')}"
        prize_text = r.get('prizeSummary', 'Certificates & National Honors')
        grade_text = r.get('gradeRange', ', '.join(map(str, r.get('eligibleGrades', []))))
        
        body += (
            f"*{idx}. {r.get('title')}*\n"
            f"   🏛️ Org: {r.get('organizer')}\n"
            f"   🎓 Eligible: {grade_text}\n"
            f"   💰 Prize: {prize_text}\n"
            f"   💵 Fee: {fee_text} | {deadline_text}\n"
            f"   👉 Direct Apply: {r.get('officialUrl')}\n\n"
        )
        
    footer = "🌐 Browse all 66+ opportunities at https://myark.in\n📢 Follow channel: https://whatsapp.com/channel/0029VbBdZ5O545uvzvZf5V1A"
    return header + body + footer

class WhatsAppWebhookHandler(BaseHTTPRequestHandler):
    """
    Standard Python HTTP Server to handle Meta Webhook Verification and incoming queries.
    """
    def do_GET(self):
        # Meta Webhook Verification
        parsed_url = urllib.parse.urlparse(self.path)
        params = urllib.parse.parse_qs(parsed_url.query)
        
        mode = params.get("hub.mode", [""])[0]
        token = params.get("hub.verify_token", [""])[0]
        challenge = params.get("hub.challenge", [""])[0]
        
        if mode == "subscribe" and token == VERIFY_TOKEN:
            print("✓ Webhook verified successfully by Meta!")
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(challenge.encode('utf-8'))
        else:
            self.send_response(403)
            self.end_headers()
            self.wfile.write(b"Verification failed")

    def do_POST(self):
        # Incoming WhatsApp Message from User
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)
        
        try:
            data = json.loads(post_data.decode('utf-8'))
            entry = data.get("entry", [])[0]
            changes = entry.get("changes", [])[0]
            value = changes.get("value", {})
            messages = value.get("messages", [])
            
            if messages:
                msg_obj = messages[0]
                from_phone = msg_obj.get("from")
                msg_type = msg_obj.get("type")
                
                if msg_type == "text":
                    incoming_text = msg_obj.get("text", {}).get("body", "")
                    print(f"[Incoming Message] From: {from_phone} | Text: {incoming_text}")
                    
                    # Generate response
                    reply_text = process_user_query(incoming_text)
                    
                    # Send response back to user
                    send_whatsapp_message(from_phone, reply_text)
                    
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"EVENT_RECEIVED")
        except Exception as e:
            print(f"Error handling POST webhook: {e}")
            self.send_response(500)
            self.end_headers()

def run_local_simulator():
    """Interactive command-line test for the bot logic"""
    print("\n" + "="*60)
    print("🤖 MyArk WhatsApp Bot Interactive Simulator (Option B)")
    print("="*60)
    print("Test queries parents and students would send:")
    print(" - 'Hi'")
    print(" - 'Class 10 Math Olympiad'")
    print(" - 'Scholarships for Class 9'")
    print(" - 'Hackathons'")
    print("Type 'exit' to quit.\n")
    
    test_queries = [
        "Hi",
        "Class 10 Math Olympiad",
        "Scholarships for Class 9"
    ]
    
    for q in test_queries:
        print(f"👤 Parent texts: \"{q}\"")
        print("🤖 MyArk Bot replies:")
        print(process_user_query(q))
        print("-" * 50)

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "server":
        port = int(os.environ.get("PORT", 8000))
        print(f"🚀 Starting MyArk WhatsApp Webhook Server on port {port}...")
        print(f"Meta Verify Token: {VERIFY_TOKEN}")
        server = HTTPServer(("0.0.0.0", port), WhatsAppWebhookHandler)
        server.serve_forever()
    else:
        run_local_simulator()
