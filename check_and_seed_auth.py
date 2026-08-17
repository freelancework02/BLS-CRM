import urllib.request
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

SUPABASE_URL = 'https://dnpgvnnkxeszmpjnonqd.supabase.co'
SERVICE_ROLE_KEY = 'sb_secret_cP681jxDecidO5HU3fcYWQ_A8Mzq7qK'

HEADERS = {
    'apikey': SERVICE_ROLE_KEY,
    'Authorization': f'Bearer {SERVICE_ROLE_KEY}',
    'Content-Type': 'application/json'
}

def test_login(identifier, password):
    payload = {
        'p_identifier': identifier,
        'p_password': password
    }
    req = urllib.request.Request(
        f'{SUPABASE_URL}/rest/v1/rpc/fn_authenticate_user',
        data=json.dumps(payload).encode('utf-8'),
        headers=HEADERS,
        method='POST'
    )
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            print(f"Login '{identifier}':", data)
            return data
    except urllib.error.HTTPError as e:
        print(f"Login '{identifier}' HTTP {e.code}:", e.read().decode('utf-8'))
    except Exception as e:
        print(f"Login '{identifier}' Error:", e)

print("Testing logins in Supabase DB:")
test_login("admin", "BLS@Admin#2026")
test_login("rahul.sharma", "BLS@Manager#2026")
test_login("priya.mehta", "BLS@Advocate#2026")
test_login("amit.kumar", "BLS@Entry#2026")
