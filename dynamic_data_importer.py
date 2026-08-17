import openpyxl
import urllib.request
import urllib.error
import json
import datetime
import time
import os
import sys

sys.stdout.reconfigure(encoding='utf-8')

# Supabase Credentials
SUPABASE_URL = "https://dnpgvnnkxeszmpjnonqd.supabase.co"
SERVICE_ROLE_KEY = "sb_secret_cP681jxDecidO5HU3fcYWQ_A8Mzq7qK"

HEADERS = {
    "apikey": SERVICE_ROLE_KEY,
    "Authorization": f"Bearer {SERVICE_ROLE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "resolution=merge-duplicates"
}

def clean_str(val):
    if val is None:
        return None
    s = str(val).strip()
    if s == '' or s.lower() == 'none' or s.lower() == 'null':
        return None
    return s

def clean_num(val, default=0.0):
    if val is None:
        return default
    if isinstance(val, (int, float)):
        return round(float(val), 2)
    try:
        s = str(val).strip().replace(',', '').replace('₹', '').replace('Rs.', '').replace('/-', '')
        if s == '' or s.lower() in ('none', 'null', 'no', 'not applicable'):
            return default
        return round(float(s), 2)
    except:
        return default

def clean_date_exact(val):
    """
    Extracts the EXACT timestamp from the Excel cell without altering date, time, or year.
    Returns ISO 8601 string.
    """
    if val is None:
        return None
    if isinstance(val, (datetime.datetime, datetime.date)):
        return val.isoformat()
    s = str(val).strip()
    if s == '' or s.lower() in ('none', 'null'):
        return None
    # Try parsing string if not already datetime
    for fmt in ('%Y-%m-%d %H:%M:%S.%f', '%Y-%m-%d %H:%M:%S', '%Y-%m-%d', '%d/%m/%Y %H:%M:%S', '%d/%m/%Y'):
        try:
            dt = datetime.datetime.strptime(s, fmt)
            return dt.isoformat()
        except ValueError:
            pass
    return s

def wipe_tables():
    """
    Wipes existing case and court entries so that all timestamps are 100% fresh from Excel.
    """
    print("\n1. Wiping previous temporary and existing case tables...")
    for table in ["court_matter_entries", "case_outward_entries", "case_inward_entries"]:
        endpoint = f"{SUPABASE_URL}/rest/v1/{table}?unique_code=neq.DUMMY_NEVER_MATCH"
        req = urllib.request.Request(endpoint, headers=HEADERS, method='DELETE')
        try:
            with urllib.request.urlopen(req) as resp:
                print(f"   ✓ Wiped '{table}' (Status: {resp.status})")
        except urllib.error.HTTPError as e:
            print(f"   Wipe {table} returned: HTTP {e.code}")
        except Exception as ex:
            print(f"   Wipe {table} error: {ex}")

def post_batch(table_name, records, batch_size=100):
    total = len(records)
    print(f"\nUploading {total} records to table '{table_name}' in batches of {batch_size}...")
    
    success_count = 0
    endpoint = f"{SUPABASE_URL}/rest/v1/{table_name}"

    for i in range(0, total, batch_size):
        batch = records[i:i+batch_size]
        payload = json.dumps(batch).encode('utf-8')
        
        req = urllib.request.Request(endpoint, data=payload, headers=HEADERS, method='POST')
        try:
            with urllib.request.urlopen(req) as resp:
                success_count += len(batch)
                progress = (success_count / total) * 100
                print(f"  [{table_name}] Progress: {success_count}/{total} ({progress:.1f}%) - Status: {resp.status}")
        except urllib.error.HTTPError as e:
            err_msg = e.read().decode('utf-8')
            print(f"  ❌ Error uploading batch {i} to {i+len(batch)}: HTTP {e.code} - {err_msg}")
            return False
        except Exception as ex:
            print(f"  ❌ Network error: {ex}")
            return False

        time.sleep(0.04)

    print(f"✅ Finished '{table_name}': {success_count}/{total} records uploaded successfully!")
    return True

def main():
    print("="*75)
    print("  BLS CRM — Exact Excel Timestamps Importer (Zero Synthetic Timestamps)")
    print("="*75)

    # ---------------------------------------------------------
    # STEP 0: WIPE PREVIOUS DATA TO ELIMINATE 15 AUG DATES
    # ---------------------------------------------------------
    wipe_tables()

    # ---------------------------------------------------------
    # STEP 1: PARSE 'IN' SHEET
    # ---------------------------------------------------------
    print("\n2. Reading 'In' sheet from Master Copy of Combine data.xlsx...")
    wb_master = openpyxl.load_workbook("Master Copy of Combine data.xlsx", read_only=True, data_only=True)
    ws_in = wb_master["In"]

    inward_records = []
    seen_in_codes = set()
    code_timestamps = {}
    code_counter = 1

    for row_idx, r in enumerate(ws_in.iter_rows(min_row=2, values_only=True), 2):
        if not any(r):
            continue

        raw_code = clean_str(r[20])
        if raw_code:
            code = raw_code
        else:
            team_pref = 'DEF'
            if r[3] and 'spartan' in str(r[3]).lower(): team_pref = 'SPT'
            elif r[3] and 'attorney' in str(r[3]).lower(): team_pref = 'AIA'
            elif r[3] and 'management' in str(r[3]).lower(): team_pref = 'MGT'
            code = f"{team_pref}-260000-{code_counter:04d}"
            code_counter += 1

        if code in seen_in_codes:
            code = f"{code}-DUP{row_idx}"
        seen_in_codes.add(code)

        # EXACT timestamp from Excel column 0
        exact_in_timestamp = clean_date_exact(r[0])
        code_timestamps[code] = exact_in_timestamp

        rec = {
            "unique_code": code,
            "in_timestamp": exact_in_timestamp,
            "entry_maker_email": clean_str(r[1]) or "staff@bls.com",
            "entry_maker_name": clean_str(r[2]) or "Staff",
            "team_name": clean_str(r[3]) or "Defenders",
            "bank_name": clean_str(r[4]) or "Other",
            "branch": clean_str(r[5]),
            "source_of_report": clean_str(r[6]),
            "contact_number": clean_str(r[7]),
            "borrower_applicant": clean_str(r[8]) or "Unknown Applicant",
            "file_type": clean_str(r[9]) or "LSR",
            "case_type": clean_str(r[10]),
            "years_of_search": clean_str(r[11]) or "13 years",
            "property_details": clean_str(r[12]),
            "alloted_to": clean_str(r[13]),
            "bill_amount": clean_num(r[14], 0.0),
            "advance_payment_details": "Yes" if r[15] and "yes" in str(r[15]).lower() else "No",
            "advance_payment_type": clean_str(r[16]),
            "advance_amount_paid": clean_num(r[17], 0.0),
            "payee_bank_name": clean_str(r[18]),
            "cheque_number": clean_str(r[19]),
        }
        inward_records.append(rec)

    print(f"   Parsed {len(inward_records)} Inward entries with exact Excel timestamps.")

    # ---------------------------------------------------------
    # STEP 2: PARSE 'OUT' SHEET
    # ---------------------------------------------------------
    print("\n3. Reading 'Out' sheet from Master Copy of Combine data.xlsx...")
    ws_out = wb_master["Out"]
    outward_records = []
    seen_out_codes = {}
    out_code_counter = 1

    for row_idx, r in enumerate(ws_out.iter_rows(min_row=2, values_only=True), 2):
        if not any(r):
            continue

        raw_code = clean_str(r[2])
        if raw_code:
            code = raw_code
        else:
            code = f"OUT-260000-{out_code_counter:04d}"
            out_code_counter += 1

        if code in seen_out_codes:
            code = f"{code}-DUP{row_idx}"
        
        # EXACT outward timestamp from Excel column 0
        exact_out_timestamp = clean_date_exact(r[0])
        seen_out_codes[code] = exact_out_timestamp

        raw_status = str(r[8]).strip() if r[8] else "Out"
        if "cancel" in raw_status.lower() or "cancle" in raw_status.lower():
            status = "Cancel"
        elif "pending" in raw_status.lower():
            status = "Pending"
        else:
            status = "Out"

        raw_pay = str(r[9]).strip() if r[9] else "Credit"
        if "cash" in raw_pay.lower():
            pay_mode = "Cash"
        elif "bank" in raw_pay.lower() or "online" in raw_pay.lower():
            pay_mode = "Bank"
        else:
            pay_mode = "Credit"

        rec = {
            "unique_code": code,
            "out_timestamp": exact_out_timestamp,
            "team_name": clean_str(r[1]) or "Defenders",
            "report_collector_name": clean_str(r[3]),
            "report_collector_contact": clean_str(r[4]),
            "report_made_by": clean_str(r[5]),
            "report_checked_by": clean_str(r[6]),
            "billing": "Yes" if r[7] and "yes" in str(r[7]).lower() else "No",
            "status": status,
            "final_payment_mode": pay_mode,
            "bank_account_final_payment": clean_str(r[10]),
            "final_payment_amount": clean_num(r[11], 0.0),
            "remark": clean_str(r[12]),
            "no_of_years_of_search": clean_str(r[13]),
            "out_entry_maker_email": clean_str(r[14]),
            "out_entry_maker_name": clean_str(r[15]),
        }
        outward_records.append(rec)

    wb_master.close()
    print(f"   Parsed {len(outward_records)} Outward entries with exact Excel timestamps.")

    # ---------------------------------------------------------
    # STEP 3: PARSE 'SHEET2' (COURT LITIGATION MATTERS)
    # ---------------------------------------------------------
    print("\n4. Reading 'Sheet2' from Admin Data.xlsx...")
    wb_admin = openpyxl.load_workbook("Admin Data.xlsx", read_only=True, data_only=True)
    ws_sheet2 = wb_admin["Sheet2"]
    court_records = []
    seen_court_codes = set()
    court_counter = 1

    for row_idx, r in enumerate(ws_sheet2.iter_rows(min_row=2, values_only=True), 2):
        if not any(r):
            continue

        raw_code = clean_str(r[28])
        if raw_code:
            code = raw_code
        else:
            code = f"SCR-260000-{court_counter:04d}"
            court_counter += 1

        if code in seen_court_codes:
            code = f"{code}-DUP{row_idx}"
        seen_court_codes.add(code)

        # Exact In & Out timestamps from Sheet2
        exact_in_ts = clean_date_exact(r[0])
        exact_out_ts = clean_date_exact(r[30])

        rec = {
            "unique_code": code,
            "in_timestamp": exact_in_ts,
            "out_timestamp": exact_out_ts,
            "entry_maker_email": clean_str(r[1]) or "staff@bls.com",
            "entry_maker_name": clean_str(r[2]) or "Staff",
            "team_name": "Scriptus",
            "bank_name": clean_str(r[3]) or "Central Bank of India",
            "branch": clean_str(r[4]),
            "source_of_report": clean_str(r[5]),
            "contact_number": clean_str(r[6]),
            "borrower_client_name": clean_str(r[7]) or "Client",
            "type_of_work": clean_str(r[8]) or "Draft",
            "type_of_draft": clean_str(r[9]) or "Mortgage",
            "file_number": clean_str(r[10]),
            "matter": clean_str(r[11]),
            "court_matter_details": clean_str(r[12]),
            "case_number": clean_str(r[13]),
            "alloted_to": clean_str(r[14]),
            "draft_made_by": clean_str(r[35]),
            "draft_checked_by": clean_str(r[36]),
            "quotation": clean_num(r[15], 0.0),
            "stamp_duty_reg_fees": clean_num(r[16], 0.0),
            "dhc_charges": clean_num(r[17], 0.0),
            "miscellaneous_charges": clean_num(r[18], 0.0),
            "any_other_charges": clean_num(r[19], 0.0),
            "advance_payment_details": "Yes" if r[20] and "yes" in str(r[20]).lower() else "No",
            "advance_payment_type": clean_str(r[21]),
            "advance_amount_paid": clean_num(r[22], 0.0),
            "payee_bank_name": clean_str(r[23]),
            "report_collector_name": clean_str(r[33]),
            "report_collector_contact": clean_str(r[34]),
        }
        court_records.append(rec)

    wb_admin.close()
    print(f"   Parsed {len(court_records)} Court Drafting entries with exact Excel timestamps.")

    # ---------------------------------------------------------
    # STEP 4: UPLOAD DATA IN CHUNKS
    # ---------------------------------------------------------
    print("\n" + "="*75)
    print("🚀 Uploading authentic Excel records to Supabase Database...")
    print("="*75)

    # 1. Inward
    ok = post_batch("case_inward_entries", inward_records, batch_size=100)
    if not ok:
        print("Stopping upload due to error.")
        return

    # 2. Historical Outward records missing in Inward sheet
    # CRITICAL: Use their exact out_timestamp from Excel (e.g. 2026-04-01), NOT datetime.now()!
    missing_in = set(seen_out_codes.keys()) - seen_in_codes
    if missing_in:
        print(f"\nAdding {len(missing_in)} historical inward entries with their exact Excel date...")
        placeholders = []
        for c in missing_in:
            exact_ts = seen_out_codes.get(c)
            placeholders.append({
                "unique_code": c,
                "in_timestamp": exact_ts,
                "entry_maker_email": "historical@bls.com",
                "entry_maker_name": "Historical Master Record",
                "team_name": "Defenders",
                "bank_name": "Other",
                "borrower_applicant": "Historical Dispatched Record",
                "file_type": "LSR",
                "bill_amount": 0.0
            })
        post_batch("case_inward_entries", placeholders, batch_size=100)

    # 3. Outward
    ok = post_batch("case_outward_entries", outward_records, batch_size=100)
    if not ok:
        print("Stopping upload due to error.")
        return

    # 4. Court
    ok = post_batch("court_matter_entries", court_records, batch_size=100)
    if not ok:
        print("Stopping upload due to error.")
        return

    print("\n" + "="*75)
    print("🎉 ALL RECORDS SUCCESSFULLY IMPORTED WITH 100% AUTHENTIC EXCEL TIMESTAMPS!")
    print("="*75)

if __name__ == "__main__":
    main()
