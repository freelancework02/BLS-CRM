import openpyxl
import datetime
import json
import os
import sys

def clean_str(val):
    if val is None:
        return None
    s = str(val).strip()
    if s == '' or s.lower() in ('none', 'null'):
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
    if val is None:
        return None
    if isinstance(val, (datetime.datetime, datetime.date)):
        return val.isoformat()
    s = str(val).strip()
    if s == '' or s.lower() in ('none', 'null'):
        return None
    for fmt in ('%Y-%m-%d %H:%M:%S.%f', '%Y-%m-%d %H:%M:%S', '%Y-%m-%d', '%d/%m/%Y %H:%M:%S', '%d/%m/%Y'):
        try:
            dt = datetime.datetime.strptime(s, fmt)
            return dt.isoformat()
        except:
            pass
    return None

def compute_aging(in_ts, is_closed, now):
    if is_closed:
        return 0, 'CLOSED', 'Closed / Dispatched'
    if not in_ts:
        return 1, 'GREEN', 'Day 1 (Green)'
    
    try:
        if isinstance(in_ts, str):
            dt = datetime.datetime.fromisoformat(in_ts.replace('Z', ''))
        elif isinstance(in_ts, datetime.datetime):
            dt = in_ts
        elif isinstance(in_ts, datetime.date):
            dt = datetime.datetime.combine(in_ts, datetime.time())
        else:
            return 1, 'GREEN', 'Day 1 (Green)'
        
        diff_days = max(1, (now - dt).days + 1)
        if diff_days <= 2:
            return diff_days, 'GREEN', f'Day {diff_days} (Green)'
        elif diff_days <= 4:
            return diff_days, 'YELLOW', f'Day {diff_days} (Yellow)'
        elif diff_days <= 6:
            return diff_days, 'ORANGE', f'Day {diff_days} (Orange)'
        else:
            return diff_days, 'RED', f'Day {diff_days}+ (Red Alert)'
    except Exception as e:
        return 1, 'GREEN', 'Day 1 (Green)'

def main():
    print("Reading Excel files to build unified CRM Case Store with Aging SLA...")
    wb = openpyxl.load_workbook("Master Copy of Combine data.xlsx", read_only=True, data_only=True)
    
    # 1. First pass: read Out sheet to find all closed/outward unique codes
    ws_out = wb["Out"]
    out_map = {}
    out_code_counter = 1
    
    for row_idx, r in enumerate(ws_out.iter_rows(min_row=2, values_only=True), 2):
        if not any(r):
            continue
        
        code = clean_str(r[2])
        if not code:
            code = f"OUT-260000-{out_code_counter:04d}"
            out_code_counter += 1
            
        exact_out_ts = clean_date_exact(r[0])
        raw_status = str(r[8]).strip() if r[8] else "Out"
        if "cancel" in raw_status.lower() or "cancle" in raw_status.lower():
            status = "Cancel"
        elif "pending" in raw_status.lower():
            status = "Pending"
        else:
            status = "Out"
            
        rec_out = {
            "unique_code": code,
            "out_timestamp": exact_out_ts,
            "team_name": clean_str(r[1]) or "Defenders",
            "report_collector_name": clean_str(r[3]),
            "report_collector_contact": clean_str(r[4]),
            "report_made_by": clean_str(r[5]),
            "report_checked_by": clean_str(r[6]),
            "billing": "Yes" if r[7] and "yes" in str(r[7]).lower() else "No",
            "status": status,
            "final_payment_mode": clean_str(r[9]) or "Credit",
            "bank_account_final_payment": clean_str(r[10]),
            "final_payment_amount": clean_num(r[11], 0.0),
            "remark": clean_str(r[12]),
            "no_of_years_of_search": clean_str(r[13]),
            "out_entry_maker_email": clean_str(r[14]),
            "out_entry_maker_name": clean_str(r[15]),
        }
        out_map[code] = rec_out
        
    print(f"Extracted {len(out_map)} Outward records.")
    
    # 2. Second pass: read In sheet and compute SLA
    now = datetime.datetime.now()
    ws_in = wb["In"]
    inward_records = []
    seen_in_codes = set()
    in_code_counter = 1
    
    color_summary = {'GREEN': 0, 'YELLOW': 0, 'ORANGE': 0, 'RED': 0, 'CLOSED': 0}
    
    for row_idx, r in enumerate(ws_in.iter_rows(min_row=2, values_only=True), 2):
        if not any(r):
            continue
            
        code = clean_str(r[20])
        if not code:
            team_pref = 'DEF'
            if r[3] and 'spartan' in str(r[3]).lower(): team_pref = 'SPT'
            elif r[3] and 'attorney' in str(r[3]).lower(): team_pref = 'AIA'
            elif r[3] and 'management' in str(r[3]).lower(): team_pref = 'MGT'
            code = f"{team_pref}-260000-{in_code_counter:04d}"
            in_code_counter += 1
            
        if code in seen_in_codes:
            code = f"{code}-DUP{row_idx}"
        seen_in_codes.add(code)
        
        in_ts = clean_date_exact(r[0])
        is_closed = code in out_map and out_map[code]["status"] == "Out"
        
        days, color, sla_lbl = compute_aging(in_ts, is_closed, now)
        color_summary[color] += 1
        
        rec_in = {
            "unique_code": code,
            "in_timestamp": in_ts,
            "entry_maker_email": clean_str(r[1]) or "staff@bls.com",
            "entry_maker_name": clean_str(r[2]) or "Aarti Chauhan",
            "team_name": clean_str(r[3]) or "Defenders",
            "bank_name": clean_str(r[4]) or "Other",
            "branch": clean_str(r[5]),
            "source_of_report": clean_str(r[6]),
            "contact_number": clean_str(r[7]),
            "borrower_applicant": clean_str(r[8]) or "Unknown Borrower",
            "file_type": clean_str(r[9]) or "LSR",
            "case_type": clean_str(r[10]),
            "years_of_search": clean_str(r[11]) or "13 years",
            "property_details": clean_str(r[12]),
            "alloted_to": clean_str(r[13]) or "Unassigned",
            "bill_amount": clean_num(r[14], 0.0),
            "advance_payment_details": "Yes" if r[15] and "yes" in str(r[15]).lower() else "No",
            "advance_payment_type": clean_str(r[16]),
            "advance_amount_paid": clean_num(r[17], 0.0),
            "payee_bank_name": clean_str(r[18]),
            "cheque_number": clean_str(r[19]),
            "is_closed": is_closed,
            "aging_days": days,
            "aging_color": color,
            "sla_status": sla_lbl
        }
        inward_records.append(rec_in)
        
    wb.close()
    print(f"Extracted {len(inward_records)} Inward records.")
    print("Aging SLA Distribution:", color_summary)
    
    os.makedirs("data", exist_ok=True)
    out_file = "data/case_store.json"
    data = {
        "inward": inward_records,
        "outward": list(out_map.values())
    }
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)
        
    print(f"Successfully wrote {out_file} ({os.path.getsize(out_file) / 1024:.1f} KB).")

if __name__ == "__main__":
    main()
