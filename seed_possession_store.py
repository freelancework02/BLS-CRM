import openpyxl
import json
import sys
import datetime

sys.stdout.reconfigure(encoding='utf-8')
wb = openpyxl.load_workbook('Possession Tracker.xlsx', data_only=True)

def to_str(v):
    if v is None: return ''
    if isinstance(v, (datetime.datetime, datetime.date)):
        return v.strftime('%Y-%m-%d')
    return str(v).strip()

def to_bool(v):
    if v is True: return True
    if v is False or v is None: return False
    s = str(v).strip().lower()
    return s in ('true', 'yes', '1', 'y')

def to_num(v):
    if v is None: return 0.0
    if isinstance(v, (int, float)): return float(v)
    s = str(v).strip().replace(',', '').replace('/-', '').replace('Rs.', '').replace('₹', '')
    try: return float(s)
    except: return 0.0

cases = []
id_counter = 1

# 1. Parse active sheet: 'Possession Tracker'
ws_new = wb['Possession Tracker']
for r_idx, r in enumerate(ws_new.iter_rows(min_row=2, values_only=True), 2):
    if not any(r[:10]): continue
    case_no = to_str(r[8])
    borrower = to_str(r[2])
    code = f'POS-2026-{id_counter:04d}'
    id_counter += 1
    cases.append({
        'id': code,
        'unique_code': code,
        'status_bucket': 'ACTIVE',
        'bank_name': to_str(r[0]) or 'Equitas Small Finance Bank',
        'branch': to_str(r[1]) or 'Jalgaon',
        'borrower_name': borrower,
        'property_details': to_str(r[3]),
        'loan_amount': to_str(r[4]),
        'outstanding_amount': to_str(r[5]),
        'loan_amount_num': to_num(r[4]),
        'outstanding_num': to_num(r[5]),
        'petition_filed': to_bool(r[6]),
        'date_of_filing': to_str(r[7]),
        'case_number': case_no,
        'court_order': to_bool(r[9]),
        'court_order_date': to_str(r[10]),
        'partial_bill': to_str(r[11]),
        'partial_bill_paid_date': to_str(r[12]),
        'is_settled_after_order': to_bool(r[13]),
        'date_of_settlement': to_str(r[14]),
        'commissioner_fees_paid': to_bool(r[15]),
        'commissioner_fees_date': to_str(r[16]),
        'commissioner_fees_amount': to_num(r[17]),
        'court_fees_paid_by': to_str(r[18]),
        'pursis_for_writ': to_bool(r[19]),
        'pursis_for_writ_date': to_str(r[20]),
        'writ_received': to_bool(r[21]),
        'writ_received_date': to_str(r[22]),
        'notice_to_borrower': to_bool(r[23]),
        'notice_to_borrower_date': to_str(r[24]),
        'police_bhatta_paid': False,
        'police_bhatta_amount': 0.0,
        'police_bhatta_date': '',
        'possession_date': to_str(r[25]),
        'final_bill': to_str(r[26]),
        'final_bill_paid_date': to_str(r[27]),
        'panchnama_report': to_bool(r[28]),
        'panchnama_report_date': to_str(r[29]),
        'is_case_settled': to_bool(r[30]),
        'created_at': datetime.datetime.now().isoformat()
    })

# 2. Parse archive sheet: 'Possession Tracker old'
ws_old = wb['Possession Tracker old']
for r_idx, r in enumerate(ws_old.iter_rows(min_row=2, values_only=True), 2):
    if not any(r[:10]): continue
    case_no = to_str(r[8])
    borrower = to_str(r[2])
    code = f'POS-HIST-{id_counter:04d}'
    id_counter += 1
    cases.append({
        'id': code,
        'unique_code': code,
        'status_bucket': 'ARCHIVE',
        'bank_name': to_str(r[0]) or 'Equitas Small Finance Bank',
        'branch': to_str(r[1]) or 'Jalgaon',
        'borrower_name': borrower,
        'property_details': to_str(r[3]),
        'loan_amount': to_str(r[4]),
        'outstanding_amount': to_str(r[5]),
        'loan_amount_num': to_num(r[4]),
        'outstanding_num': to_num(r[5]),
        'petition_filed': to_bool(r[6]),
        'date_of_filing': to_str(r[7]),
        'case_number': case_no,
        'court_order': to_bool(r[9]),
        'court_order_date': to_str(r[10]),
        'partial_bill': to_str(r[11]),
        'partial_bill_paid_date': to_str(r[12]),
        'is_settled_after_order': to_bool(r[13]),
        'date_of_settlement': to_str(r[14]),
        'commissioner_fees_paid': to_bool(r[15]),
        'commissioner_fees_date': to_str(r[16]),
        'commissioner_fees_amount': to_num(r[17]),
        'court_fees_paid_by': to_str(r[18]),
        'pursis_for_writ': to_bool(r[19]),
        'pursis_for_writ_date': to_str(r[20]),
        'writ_received': to_bool(r[21]),
        'writ_received_date': to_str(r[22]),
        'notice_to_borrower': to_bool(r[23]),
        'notice_to_borrower_date': to_str(r[24]),
        'police_bhatta_paid': to_bool(r[25]),
        'police_bhatta_amount': to_num(r[26]),
        'police_bhatta_date': to_str(r[27]),
        'possession_date': to_str(r[28]),
        'final_bill': to_str(r[29]),
        'final_bill_number': to_str(r[30]),
        'final_bill_status': to_str(r[31]),
        'final_bill_paid_date': to_str(r[32]),
        'panchnama_report': to_bool(r[33]),
        'panchnama_report_date': to_str(r[34]),
        'is_case_settled': to_bool(r[35]),
        'created_at': datetime.datetime.now().isoformat()
    })

ws_bank = wb['Bank name List']
banks = [to_str(r[0]) for r in ws_bank.iter_rows(values_only=True) if r[0]]

ws_branch = wb['Branch List']
branches = [to_str(r[0]) for r in ws_branch.iter_rows(values_only=True) if r[0]]

store_data = {
    'company_entity': 'BLS_ENFORCEMENT',
    'company_name': 'BLS Enforcement Private Limited',
    'total_cases': len(cases),
    'banks': banks,
    'branches': branches,
    'cases': cases
}

with open('data/possession_tracker_store.json', 'w', encoding='utf-8') as f:
    json.dump(store_data, f, indent=2, ensure_ascii=False)

print(f'Successfully exported {len(cases)} cases to data/possession_tracker_store.json')
