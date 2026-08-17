import openpyxl
import datetime
import os
import sys

def escape_sql(val):
    if val is None:
        return 'NULL'
    if isinstance(val, (datetime.datetime, datetime.date)):
        return f"'{val.isoformat()}'"
    if isinstance(val, (int, float)):
        return str(val)
    s = str(val).strip()
    if s == '' or s.lower() == 'none' or s.lower() == 'null':
        return 'NULL'
    # Escape single quotes and newlines
    s = s.replace("'", "''").replace("\n", " ").replace("\r", "")
    return f"'{s}'"

def num_sql(val, default=0.0):
    if val is None:
        return str(default)
    if isinstance(val, (int, float)):
        return str(round(float(val), 2))
    try:
        s = str(val).strip().replace(',', '').replace('₹', '').replace('Rs.', '').replace('/-', '')
        if s == '' or s.lower() == 'none' or s.lower() == 'null' or s.lower() == 'no' or s.lower() == 'not applicable':
            return str(default)
        return str(round(float(s), 2))
    except:
        return str(default)

def date_sql(val):
    if val is None:
        return 'NULL'
    if isinstance(val, (datetime.datetime, datetime.date)):
        return f"'{val.isoformat()}'"
    s = str(val).strip()
    if s == '' or s.lower() == 'none' or s.lower() == 'null':
        return 'NULL'
    s = s.replace("'", "''")
    return f"'{s}'"

def main():
    print("Starting ETL script to extract all data from Excel files...")

    output_dir = "C:\\Users\\91956\\.gemini\\antigravity-ide\\brain\\3a4a05c6-6615-465e-8049-0670b16822eb"
    os.makedirs(output_dir, exist_ok=True)

    master_sql_path = os.path.join(output_dir, "BLS_MASTER_DATA_IMPORT.sql")
    inward_sql_path = os.path.join(output_dir, "02_import_case_inward_entries.sql")
    outward_sql_path = os.path.join(output_dir, "03_import_case_outward_entries.sql")
    court_sql_path = os.path.join(output_dir, "04_import_court_matter_entries.sql")

    # =========================================================================
    # 1. READ IN SHEET
    # =========================================================================
    wb_master = openpyxl.load_workbook("Master Copy of Combine data.xlsx", read_only=True, data_only=True)
    ws_in = wb_master["In"]

    inward_records = []
    seen_in_codes = set()
    code_counter = 1

    for row_idx, r in enumerate(ws_in.iter_rows(min_row=2, values_only=True), 2):
        if not any(r):
            continue
        
        # Unique code
        raw_code = r[20]
        if raw_code and str(raw_code).strip() != '' and str(raw_code).lower() != 'none':
            code = str(raw_code).strip()
        else:
            team_pref = 'DEF'
            if r[3] and 'spartan' in str(r[3]).lower(): team_pref = 'SPT'
            elif r[3] and 'attorney' in str(r[3]).lower(): team_pref = 'AIA'
            elif r[3] and 'management' in str(r[3]).lower(): team_pref = 'MGT'
            code = f"{team_pref}-260000-{code_counter:04d}"
            code_counter += 1

        # Avoid duplicate unique codes by suffixing if duplicate
        if code in seen_in_codes:
            code = f"{code}-DUP{row_idx}"
        seen_in_codes.add(code)

        in_ts = date_sql(r[0])
        email = escape_sql(r[1])
        entry_maker = escape_sql(r[2])
        team = escape_sql(r[3] or 'Defenders')
        bank = escape_sql(r[4] or 'Other')
        branch = escape_sql(r[5])
        source = escape_sql(r[6])
        contact = escape_sql(r[7])
        borrower = escape_sql(r[8] or 'Unknown Applicant')
        file_type = escape_sql(r[9] or 'LSR')
        case_type = escape_sql(r[10])
        years = escape_sql(r[11] or '13 years')
        prop_details = escape_sql(r[12])
        alloted = escape_sql(r[13])
        bill_amt = num_sql(r[14], 0.0)
        adv_details = escape_sql('Yes' if r[15] and 'yes' in str(r[15]).lower() else 'No')
        adv_type = escape_sql(r[16])
        adv_amt = num_sql(r[17], 0.0)
        payee_bank = escape_sql(r[18])
        cheque_no = escape_sql(r[19])

        inward_records.append((
            f"'{code}'", in_ts, email, entry_maker, team, bank, branch,
            source, contact, borrower, file_type, case_type, years,
            prop_details, alloted, bill_amt, adv_details, adv_type,
            adv_amt, payee_bank, cheque_no
        ))

    print(f"Extracted {len(inward_records)} inward case records.")

    # =========================================================================
    # 2. READ OUT SHEET
    # =========================================================================
    ws_out = wb_master["Out"]
    outward_records = []
    seen_out_codes = set()
    out_code_counter = 1

    for row_idx, r in enumerate(ws_out.iter_rows(min_row=2, values_only=True), 2):
        if not any(r):
            continue

        raw_code = r[2]
        if raw_code and str(raw_code).strip() != '' and str(raw_code).lower() != 'none':
            code = str(raw_code).strip()
        else:
            code = f"OUT-260000-{out_code_counter:04d}"
            out_code_counter += 1

        if code in seen_out_codes:
            code = f"{code}-DUP{row_idx}"
        seen_out_codes.add(code)

        out_ts = date_sql(r[0])
        team = escape_sql(r[1] or 'Defenders')
        collector_name = escape_sql(r[3])
        collector_contact = escape_sql(r[4])
        report_made_by = escape_sql(r[5])
        report_checked_by = escape_sql(r[6])
        billing = escape_sql('Yes' if r[7] and 'yes' in str(r[7]).lower() else 'No')
        
        raw_status = str(r[8]).strip() if r[8] else 'Out'
        if 'cancel' in raw_status.lower() or 'cancle' in raw_status.lower():
            status = "'Cancel'"
        elif 'pending' in raw_status.lower():
            status = "'Pending'"
        else:
            status = "'Out'"

        raw_pay_mode = str(r[9]).strip() if r[9] else 'Credit'
        if 'cash' in raw_pay_mode.lower():
            pay_mode = "'Cash'"
        elif 'bank' in raw_pay_mode.lower() or 'online' in raw_pay_mode.lower():
            pay_mode = "'Bank'"
        else:
            pay_mode = "'Credit'"

        bank_acc = escape_sql(r[10])
        final_amt = num_sql(r[11], 0.0)
        remark = escape_sql(r[12])
        search_years = escape_sql(r[13])
        out_maker_email = escape_sql(r[14])
        out_maker_name = escape_sql(r[15])

        outward_records.append((
            f"'{code}'", out_ts, team, collector_name, collector_contact,
            report_made_by, report_checked_by, billing, status, pay_mode,
            bank_acc, final_amt, remark, search_years, out_maker_email, out_maker_name
        ))

    wb_master.close()
    print(f"Extracted {len(outward_records)} outward case records.")

    # =========================================================================
    # 3. READ SHEET2 (COURT MATTERS)
    # =========================================================================
    wb_admin = openpyxl.load_workbook("Admin Data.xlsx", read_only=True, data_only=True)
    ws_sheet2 = wb_admin["Sheet2"]
    court_records = []
    seen_court_codes = set()
    court_code_counter = 1

    for row_idx, r in enumerate(ws_sheet2.iter_rows(min_row=2, values_only=True), 2):
        if not any(r):
            continue

        raw_code = r[28]
        if raw_code and str(raw_code).strip() != '' and str(raw_code).lower() != 'none':
            code = str(raw_code).strip()
        else:
            code = f"SCR-260000-{court_code_counter:04d}"
            court_code_counter += 1

        if code in seen_court_codes:
            code = f"{code}-DUP{row_idx}"
        seen_court_codes.add(code)

        in_ts = date_sql(r[0])
        email = escape_sql(r[1])
        entry_maker = escape_sql(r[2])
        bank = escape_sql(r[3] or 'Central Bank of India')
        branch = escape_sql(r[4])
        source = escape_sql(r[5])
        contact = escape_sql(r[6])
        borrower = escape_sql(r[7] or 'Client')
        type_of_work = escape_sql(r[8] or 'Draft')
        type_of_draft = escape_sql(r[9] or 'Mortgage')
        file_no = escape_sql(r[10])
        matter = escape_sql(r[11])
        court_matter_details = escape_sql(r[12])
        case_no = escape_sql(r[13])
        alloted = escape_sql(r[14])
        quotation = num_sql(r[15], 0.0)
        stamp_duty = num_sql(r[16], 0.0)
        dhc = num_sql(r[17], 0.0)
        misc = num_sql(r[18], 0.0)
        other_chg = num_sql(r[19], 0.0)
        adv_details = escape_sql('Yes' if r[20] and 'yes' in str(r[20]).lower() else 'No')
        adv_type = escape_sql(r[21])
        adv_amt = num_sql(r[22], 0.0)
        payee_bank = escape_sql(r[23])
        out_ts = date_sql(r[30])
        out_maker_email = escape_sql(r[31])
        out_maker_name = escape_sql(r[32])
        collector_name = escape_sql(r[33])
        collector_contact = escape_sql(r[34])
        draft_made_by = escape_sql(r[35])
        draft_checked_by = escape_sql(r[36])

        court_records.append((
            f"'{code}'", in_ts, out_ts, email, entry_maker, bank, branch,
            source, contact, borrower, type_of_work, type_of_draft,
            file_no, matter, court_matter_details, case_no, alloted,
            draft_made_by, draft_checked_by, quotation, stamp_duty,
            dhc, misc, other_chg, adv_details, adv_type, adv_amt,
            payee_bank, collector_name, collector_contact
        ))

    wb_admin.close()
    print(f"Extracted {len(court_records)} court drafting records.")

    # =========================================================================
    # 4. GENERATE INWARD ENTRIES SQL
    # =========================================================================
    with open(inward_sql_path, "w", encoding="utf-8") as f:
        f.write("-- BLS Case Inward Entries Data Import\n")
        f.write("BEGIN;\n\n")
        
        batch_size = 200
        for i in range(0, len(inward_records), batch_size):
            batch = inward_records[i:i+batch_size]
            f.write("INSERT INTO case_inward_entries (\n")
            f.write("    unique_code, in_timestamp, entry_maker_email, entry_maker_name,\n")
            f.write("    team_name, bank_name, branch, source_of_report, contact_number,\n")
            f.write("    borrower_applicant, file_type, case_type, years_of_search,\n")
            f.write("    property_details, alloted_to, bill_amount, advance_payment_details,\n")
            f.write("    advance_payment_type, advance_amount_paid, payee_bank_name, cheque_number\n")
            f.write(") VALUES\n")
            
            value_lines = []
            for r in batch:
                value_lines.append(f"  ({', '.join(r)})")
            f.write(",\n".join(value_lines))
            f.write("\nON CONFLICT (unique_code) DO UPDATE SET\n")
            f.write("    borrower_applicant = EXCLUDED.borrower_applicant,\n")
            f.write("    team_name = EXCLUDED.team_name,\n")
            f.write("    bank_name = EXCLUDED.bank_name,\n")
            f.write("    alloted_to = EXCLUDED.alloted_to,\n")
            f.write("    bill_amount = EXCLUDED.bill_amount;\n\n")

        f.write("COMMIT;\n")

    print(f"Written: {inward_sql_path}")

    # =========================================================================
    # 5. GENERATE OUTWARD ENTRIES SQL
    # =========================================================================
    with open(outward_sql_path, "w", encoding="utf-8") as f:
        f.write("-- BLS Case Outward Entries Data Import\n")
        f.write("BEGIN;\n\n")

        # First insert placeholder inward entries for any outward codes missing in inward table
        missing_in_codes = seen_out_codes - seen_in_codes
        if missing_in_codes:
            f.write(f"-- Auto-generating {len(missing_in_codes)} placeholder inward records for orphaned outward codes\n")
            missing_list = list(missing_in_codes)
            for i in range(0, len(missing_list), 200):
                batch = missing_list[i:i+200]
                val_lines = [f"  ('{c}', NOW(), 'system@bls.com', 'System Migration', 'Defenders', 'Other', 'Historical Outward Record', 'LSR', 0.00)" for c in batch]
                f.write("INSERT INTO case_inward_entries (unique_code, in_timestamp, entry_maker_email, entry_maker_name, team_name, bank_name, borrower_applicant, file_type, bill_amount) VALUES\n")
                f.write(",\n".join(val_lines))
                f.write("\nON CONFLICT (unique_code) DO NOTHING;\n\n")

        for i in range(0, len(outward_records), batch_size):
            batch = outward_records[i:i+batch_size]
            f.write("INSERT INTO case_outward_entries (\n")
            f.write("    unique_code, out_timestamp, team_name, report_collector_name,\n")
            f.write("    report_collector_contact, report_made_by, report_checked_by,\n")
            f.write("    billing, status, final_payment_mode, bank_account_final_payment,\n")
            f.write("    final_payment_amount, remark, no_of_years_of_search,\n")
            f.write("    out_entry_maker_email, out_entry_maker_name\n")
            f.write(") VALUES\n")

            value_lines = []
            for r in batch:
                value_lines.append(f"  ({', '.join(r)})")
            f.write(",\n".join(value_lines))
            f.write("\nON CONFLICT (unique_code) DO UPDATE SET\n")
            f.write("    out_timestamp = EXCLUDED.out_timestamp,\n")
            f.write("    report_made_by = EXCLUDED.report_made_by,\n")
            f.write("    report_checked_by = EXCLUDED.report_checked_by,\n")
            f.write("    status = EXCLUDED.status,\n")
            f.write("    billing = EXCLUDED.billing,\n")
            f.write("    final_payment_mode = EXCLUDED.final_payment_mode,\n")
            f.write("    final_payment_amount = EXCLUDED.final_payment_amount;\n\n")

        f.write("COMMIT;\n")

    print(f"Written: {outward_sql_path}")

    # =========================================================================
    # 6. GENERATE COURT MATTERS SQL
    # =========================================================================
    with open(court_sql_path, "w", encoding="utf-8") as f:
        f.write("-- BLS Court & Litigation Drafting Data Import\n")
        f.write("BEGIN;\n\n")

        for i in range(0, len(court_records), batch_size):
            batch = court_records[i:i+batch_size]
            f.write("INSERT INTO court_matter_entries (\n")
            f.write("    unique_code, in_timestamp, out_timestamp, entry_maker_email,\n")
            f.write("    entry_maker_name, bank_name, branch, source_of_report,\n")
            f.write("    contact_number, borrower_client_name, type_of_work,\n")
            f.write("    type_of_draft, file_number, matter, court_matter_details,\n")
            f.write("    case_number, alloted_to, draft_made_by, draft_checked_by,\n")
            f.write("    quotation, stamp_duty_reg_fees, dhc_charges, miscellaneous_charges,\n")
            f.write("    any_other_charges, advance_payment_details, advance_payment_type,\n")
            f.write("    advance_amount_paid, payee_bank_name, report_collector_name,\n")
            f.write("    report_collector_contact\n")
            f.write(") VALUES\n")

            value_lines = []
            for r in batch:
                value_lines.append(f"  ({', '.join(r)})")
            f.write(",\n".join(value_lines))
            f.write("\nON CONFLICT (unique_code) DO UPDATE SET\n")
            f.write("    borrower_client_name = EXCLUDED.borrower_client_name,\n")
            f.write("    alloted_to = EXCLUDED.alloted_to,\n")
            f.write("    draft_made_by = EXCLUDED.draft_made_by,\n")
            f.write("    draft_checked_by = EXCLUDED.draft_checked_by;\n\n")

        f.write("COMMIT;\n")

    print(f"Written: {court_sql_path}")

    # =========================================================================
    # 7. GENERATE COMBINED MASTER SQL SCRIPT
    # =========================================================================
    with open(master_sql_path, "w", encoding="utf-8") as f:
        f.write("-- ============================================================\n")
        f.write("--  BLS CRM MASTER DATA IMPORT SCRIPT\n")
        f.write("--  Version: 1.0.0\n")
        f.write("--  Total Records Imported:\n")
        f.write(f"--    Inward Case Entries : {len(inward_records)}\n")
        f.write(f"--    Outward Case Entries: {len(outward_records)}\n")
        f.write(f"--    Court Drafting Mat. : {len(court_records)}\n")
        f.write("-- ============================================================\n\n")

        f.write("-- 1. PERMISSIONS & CLEANUP\n")
        f.write("GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;\n")
        f.write("GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;\n")
        f.write("GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;\n\n")

        f.write("-- Delete previous temp/demo records\n")
        f.write("TRUNCATE case_inward_entries, case_outward_entries, court_matter_entries CASCADE;\n\n")

        # Append inward
        with open(inward_sql_path, "r", encoding="utf-8") as f_in:
            f.write(f_in.read())
            f.write("\n\n")

        # Append outward
        with open(outward_sql_path, "r", encoding="utf-8") as f_out:
            f.write(f_out.read())
            f.write("\n\n")

        # Append court
        with open(court_sql_path, "r", encoding="utf-8") as f_crt:
            f.write(f_crt.read())
            f.write("\n\n")

        f.write("-- Grant permissions on all views and tables\n")
        f.write("GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon, authenticated;\n")

    print(f"Successfully generated Master Import SQL: {master_sql_path} (Size: {os.path.getsize(master_sql_path) / 1024 / 1024:.2f} MB)")

if __name__ == '__main__':
    main()
