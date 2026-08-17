import openpyxl
import sys

sys.stdout.reconfigure(encoding='utf-8')

# 1. Admin Data.xlsx (read_only=True)
wb_admin = openpyxl.load_workbook('Admin Data.xlsx', read_only=True, data_only=True)

print('======================================================================')
print('  EXACT LOCATIONS IN EXCEL SHEETS FOR ADVOCATE POINTS & LEADERBOARD  ')
print('======================================================================')

if 'PointsTable' in wb_admin.sheetnames:
    ws_pt = wb_admin['PointsTable']
    print('\n📍 [LOCATION 1] Workbook: "Admin Data.xlsx"')
    print('   Sheet Name: "PointsTable"')
    print('   Range: Cells A1:C10')
    print('   Content:')
    for r_idx, row in enumerate(ws_pt.iter_rows(values_only=True), 1):
        if any(row):
            print(f'     Row {r_idx:2d}: {row[:3]}')

if 'Points' in wb_admin.sheetnames:
    ws_p = wb_admin['Points']
    print('\n📍 [LOCATION 2] Workbook: "Admin Data.xlsx"')
    print('   Sheet Name: "Points"')
    print('   Range: Rows 1 to 20')
    print('   Content:')
    for r_idx, row in enumerate(ws_p.iter_rows(values_only=True), 1):
        clean_row = [c for c in row if c is not None]
        if clean_row and r_idx <= 20:
            print(f'     Row {r_idx:2d}: {clean_row}')

if 'MonthWisePerformance' in wb_admin.sheetnames:
    ws_mwp = wb_admin['MonthWisePerformance']
    print('\n📍 [LOCATION 3] Workbook: "Admin Data.xlsx"')
    print('   Sheet Name: "MonthWisePerformance"')
    print('   Range: Rows 1 to 20')
    print('   Content:')
    for r_idx, row in enumerate(ws_mwp.iter_rows(values_only=True), 1):
        clean_row = [c for c in row if c is not None]
        if clean_row and r_idx <= 20:
            print(f'     Row {r_idx:2d}: {clean_row}')

wb_admin.close()

# 2. Master Copy of Combine data.xlsx -> Combined Sheet (Point calculation column)
wb_master = openpyxl.load_workbook('Master Copy of Combine data.xlsx', read_only=True, data_only=True)
ws_comb = wb_master['Combined']
print('\n📍 [LOCATION 4] Workbook: "Master Copy of Combine data.xlsx"')
print('   Sheet Name: "Combined"')
header = list(next(ws_comb.iter_rows(min_row=1, max_row=1, values_only=True)))
for idx, h in enumerate(header, 1):
    col_letter = openpyxl.utils.get_column_letter(idx)
    if h and ('point' in str(h).lower() or 'score' in str(h).lower() or 'turnaround' in str(h).lower() or 'report made' in str(h).lower() or 'checked' in str(h).lower()):
        print(f'   Column {col_letter} (Index {idx}): Header = "{h}"')

wb_master.close()
