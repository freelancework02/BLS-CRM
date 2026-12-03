import json
import os
import urllib.request
import urllib.error


def load_env_file(base_dir: str):
    env_path = os.path.join(base_dir, ".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_env_file(BASE_DIR)

SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "")
SECRET_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

HEADERS = {
    "apikey": SECRET_KEY,
    "Authorization": f"Bearer {SECRET_KEY}",
    "Content-Type": "application/json",
    "Prefer": "resolution=merge-duplicates,return=minimal",
}


def normalize_batch(rows: list) -> list:
    all_keys = set()
    for r in rows:
        all_keys.update(r.keys())
    ordered_keys = sorted(all_keys)
    return [{k: r.get(k, None) for k in ordered_keys} for r in rows]


def upsert_batch(table: str, rows: list, on_conflict: str = "id", batch_size: int = 250):
    if not rows:
        print(f"  [SKIP] {table}: 0 rows")
        return
    total = len(rows)
    for start in range(0, total, batch_size):
        chunk = normalize_batch(rows[start : start + batch_size])
        url = f"{SUPABASE_URL}/rest/v1/{table}?on_conflict={on_conflict}"
        data = json.dumps(chunk, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(url, data=data, headers=HEADERS, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                if resp.status not in (200, 201, 204):
                    print(f"  [WARN] {table} batch {start}: HTTP {resp.status}")
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            print(f"  [ERROR] {table} batch {start}: HTTP {e.code} -> {err_body[:300]}")
            raise
    print(f"  [OK] {table}: {total} rows upserted.")


def main():
    if not SUPABASE_URL or not SECRET_KEY:
        raise RuntimeError("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment/.env")

    # 1. Employees
    with open(os.path.join(BASE_DIR, "data", "employees_master.json"), "r", encoding="utf-8") as f:
        emps = json.load(f)
    upsert_batch("crm_employees", emps, on_conflict="id")

    # 2. Banks
    with open(os.path.join(BASE_DIR, "data", "banks_master.json"), "r", encoding="utf-8") as f:
        banks = json.load(f)
    upsert_batch("crm_banks", banks, on_conflict="id")

    # 3. Departments
    with open(os.path.join(BASE_DIR, "data", "departments_master.json"), "r", encoding="utf-8") as f:
        depts = json.load(f)
    upsert_batch("crm_departments", depts, on_conflict="id")

    # 4. Inward & Outward Cases
    with open(os.path.join(BASE_DIR, "data", "case_store.json"), "r", encoding="utf-8") as f:
        cases = json.load(f)
    inward = cases.get("inward", [])
    outward = cases.get("outward", [])
    in_map = {r["unique_code"]: r for r in inward if r.get("unique_code")}
    out_map = {r["unique_code"]: r for r in outward if r.get("unique_code")}
    upsert_batch("case_inward_entries", list(in_map.values()), on_conflict="unique_code", batch_size=300)
    upsert_batch("case_outward_entries", list(out_map.values()), on_conflict="unique_code", batch_size=300)

    # 5. Possession Cases
    with open(os.path.join(BASE_DIR, "data", "possession_tracker_store.json"), "r", encoding="utf-8") as f:
        poss = json.load(f).get("cases", [])
    upsert_batch("crm_possession_cases", poss, on_conflict="id")

    # 6. Cash Diary
    with open(os.path.join(BASE_DIR, "data", "cash_diary_store.json"), "r", encoding="utf-8") as f:
        cd = json.load(f)
    entries = cd.get("entries", []) if isinstance(cd, dict) else cd
    upsert_batch("crm_cash_diary", entries, on_conflict="id")

    # 7. Tasks
    tasks_path = os.path.join(BASE_DIR, "data", "tasks_store.json")
    if os.path.exists(tasks_path):
        with open(tasks_path, "r", encoding="utf-8") as f:
            tasks = json.load(f).get("tasks", [])
        upsert_batch("crm_tasks", tasks, on_conflict="id")

    print("\nALL DATA MIGRATED TO SUPABASE SUCCESSFULLY!")


if __name__ == "__main__":
    main()
