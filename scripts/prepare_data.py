"""Build every JSON file the site reads, from the projects' own datasets.

Usage:
  python scripts/prepare_data.py <folder with the cloned repos> <big-five player csv> <EcoVision image folder>

Outputs
  data/fields.json  the nine 579-dot layouts shown on the home page
  data/charts.json  the numbers behind the charts on the project pages

Nothing here is typed in by hand except the fraud scores, which come from the
written coursework report, and the gym schema, which comes from its SQL.
"""
import glob, json, math, os, re, sys, zipfile
import numpy as np
import pandas as pd

N = 579            # 284,807 payments / 492 frauds, rounded
W, H = 1000, 800   # drawing box shared by every layout
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "data")
repos, players_csv, images = sys.argv[1:4]
find = lambda p: glob.glob(os.path.join(repos, p))[0]

fields, charts = {}, {}


def field(slug, pts, labels, r=8.5):
    """pts: list of (x, y, colour) with colour 0 base, 1 accent, 2 third, 3 muted, 4 fourth, 5 fifth."""
    assert len(pts) == N, (slug, len(pts))
    fields[slug] = {
        "r": r,
        "p": [[round(float(x), 1), round(float(y), 1), int(c)] for x, y, c in pts],
        "labels": [dict(x=round(x), y=round(y), t=t, a=a) for x, y, t, a in labels],
    }


def share(counts, total=N):
    """Split `total` dots in proportion to counts (largest remainder)."""
    c = np.asarray(counts, float)
    raw = c / c.sum() * total
    out = np.floor(raw).astype(int)
    for i in np.argsort(out - raw)[: total - out.sum()]:
        out[i] += 1
    return out


# 1. Fraud: the true ratio, one dot per payment --------------------------------
cols, sx, sy = 27, 36.5, 35
x0, y0 = (W - (cols - 1) * sx) / 2, 28
hit = 10 * cols + 18
pts = [(x0 + (i % cols) * sx, y0 + (i // cols) * sy, 1 if i == hit else 0) for i in range(N)]
field("credit-card-fraud", pts, [], r=9)
charts["credit-card-fraud"] = {
    "detectors": [
        {"name": "Isolation Forest", "precision": 0.31, "recall": 0.34, "f1": 0.32},
        {"name": "One-Class SVM", "precision": 0.07, "recall": 0.47, "f1": 0.12},
        {"name": "DBSCAN", "precision": 0.0, "recall": 1.0, "f1": 0.0},
        {"name": "Local Outlier Factor", "precision": 0.0, "recall": 0.0, "f1": 0.0},
    ]
}

# 2. Climate: five k-means groups across Nigeria ------------------------------
# Made by scripts/nigeria_climate.py from the project's own code.
cells = pd.read_csv(os.path.join(HERE, "raw", "nigeria_cells.csv"))
scores = pd.read_csv(os.path.join(HERE, "raw", "nigeria_scores.csv"))
land = cells.dropna().copy()
sea = cells[cells.cluster.isna()]
bands = [("Uplands", 5), ("Wet south", 0), ("Middle belt", 2), ("Savanna", 4), ("Sahel", 1)]  # in order of mean latitude
land["c"] = land.cluster.astype(int).map(lambda i: bands[i][1])
row = 28                                          # one 0.5 degree step of latitude
col = row * 0.625 * math.cos(math.radians(9)) / 0.5  # 0.625 degrees of longitude, true shape at 9N
mx = lambda lon: 22 + (lon - cells.lon.min()) / 0.625 * col
my = lambda lat: 128 + (cells.lat.max() - lat) / 0.5 * row
pts = [(mx(a), my(b), c) for a, b, c in zip(land.lon, land.lat, land.c)]
pts += [(mx(a), my(b), 3) for a, b in zip(sea.lon, sea.lat)]
# The dots left over draw the rain that falls at each latitude, split between the groups it falls on.
by_lat = land.groupby("lat")
rain = by_lat.precip_total.mean()
per_row = share(rain, N - len(pts))
for lat, n in zip(rain.index, per_row):
    groups = by_lat.get_group(lat).groupby("c").agg(rain=("precip_total", "sum"), lon=("lon", "mean")).sort_values("lon")
    hues = np.repeat(groups.index.to_numpy(), share(groups.rain, n))
    pts += [(W - 18 - 19.5 * (per_row.max() - 1 - i), my(lat), c) for i, c in enumerate(hues)]
print("climate: one rain dot =", round(rain.sum() / per_row.sum()), "mm, longest row", per_row.max())
field("climate-clustering", pts, [
    (22, 92, "Nigeria and its borders", "start"),
    (W - 18 - 19.5 * (per_row.max() - 1), 92, "Rain in a year", "start"),
    (22, my(cells.lat.min()) + 44, "Gulf of Guinea", "start"),
], r=8.5)
mean = land.groupby("cluster")[["t2m_mean", "t2m_annual_range", "precip_total", "dry_months", "rh2m_mean"]].mean()
spread = ((land.lat - land.lat.mean()) ** 2).sum()
within = sum(((g.lat - g.lat.mean()) ** 2).sum() for _, g in land.groupby("cluster"))
charts["climate-clustering"] = {
    "silhouette": [{"k": int(k), "score": float(v)} for k, v in zip(scores.k, scores.silhouette)],
    "latitudeExplained": round(float(1 - within / spread), 3),
    "clusters": [
        {"name": name, "colour": colour, "cells": int((land.cluster == i).sum()),
         **{f: round(float(v), 1) for f, v in mean.loc[i].items()}}
        for i, (name, colour) in enumerate(bands)
    ],
    # lon, lat, group colour (3 = sea), mean temperature, yearly rain, dry months
    "points": [[lon, lat, int(c), round(t, 1), round(p), int(d)] for lon, lat, c, t, p, d in
               zip(land.lon, land.lat, land.c, land.t2m_mean, land.precip_total, land.dry_months)]
              + [[lon, lat, 3] for lon, lat in zip(sea.lon, sea.lat)],
}

# 3. FootyStats: xG against progressive carries --------------------------------
f = pd.read_csv(players_csv, index_col=0)
f = f[f.TmPos != "Goalkeeper"].drop_duplicates(["Player", "Squad"])
f = f.nlargest(N, "Min_Playing")
fwd = {"Centre-Forward", "Second Striker", "Left Winger", "Right Winger"}
f["c"] = f.TmPos.isin(fwd).astype(int)
xg, pc = f["xG_Expected.x"], f["PrgC_Progression"]
XM, YM = 32, 240
assert xg.max() <= XM and pc.max() <= YM, (xg.max(), pc.max())
fx = lambda v: 70 + v / XM * 890
fy = lambda v: 720 - v / YM * 690
top = [f.loc[xg.idxmax()], f.loc[pc.idxmax()]]
field("footystats", [(fx(a), fy(b), c) for a, b, c in zip(xg, pc, f.c)],
      [(fx(t["xG_Expected.x"]), fy(t.PrgC_Progression) - 22, t.Player, "middle") for t in top]
      + [(960, 775, "Expected goals", "end"), (40, 14, "Progressive carries", "start")], r=8)
charts["footystats"] = {
    "points": [[p, s, pos, round(float(a), 1), int(b), int(c)] for p, s, pos, a, b, c in
               zip(f.Player, f.Squad, f.TmPos, xg, pc, f.c)],
    "minMinutes": int(f.Min_Playing.min()),
}

# 4. EcoVision: the training images by bin -------------------------------------
bins = ["paper", "containers", "compost", "waste"]
counts = [len(os.listdir(os.path.join(images, b))) for b in bins]
pts, labels = [], []
centres = [(265, 207), (730, 200), (265, 604), (730, 604)]
for b, n, (cx, cy) in zip(bins, share(counts), centres):
    gap = 13.2
    for i in range(n):
        rad, ang = gap * math.sqrt(i + 0.5), i * math.pi * (3 - math.sqrt(5))
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang), 1 if b == "waste" else 0))
    labels.append((cx, cy + gap * math.sqrt(n) + 32, b.capitalize(), "middle"))
field("ecovision", pts, labels, r=9.5)
charts["ecovision"] = {"images": [{"name": b.capitalize(), "count": c} for b, c in zip(bins, counts)]}

# 5. Radar: Martinelli and Rashford, 2022-23 -----------------------------------
nb = json.load(open(find("Footballers*/*.ipynb"), encoding="utf-8"))
out = "".join("".join(o.get("text", [])) for c in nb["cells"] if "S1.append" in "".join(c["source"]) for o in c["outputs"])
mart, rash = json.loads(out.strip())
metrics = ["Goals", "Non-penalty goals", "Assists", "Goals + assists", "Expected goals", "Expected assists",
           "Progressive carries", "Progressive passes", "Progressive passes received",
           "Goals + assists per 90", "Non-penalty xG + xA per 90"]
lo = [min(a, b) * 0.8 for a, b in zip(mart, rash)]   # same ranges as the notebook
hi = [max(a, b) * 1.2 for a, b in zip(mart, rash)]
k, R, cx, cy = len(metrics), 350, 500, 405
ang = [-math.pi / 2 + 2 * math.pi * i / k for i in range(k)]
poly = lambda v: [(cx + R * (x - a) / (b - a) * math.cos(t), cy + R * (x - a) / (b - a) * math.sin(t))
                  for x, a, b, t in zip(v, lo, hi, ang)]


def along(path, n, c):
    path = path + path[:1]
    seg = [math.dist(a, b) for a, b in zip(path, path[1:])]
    total, res = sum(seg), []
    for i in range(n):
        d, j = total * i / n, 0
        while d > seg[j]:
            d -= seg[j]; j += 1
        (ax, ay), (bx, by) = path[j], path[j + 1]
        res.append((ax + (bx - ax) * d / seg[j], ay + (by - ay) * d / seg[j], c))
    return res


ring = [(cx + R * math.cos(2 * math.pi * i / 139), cy + R * math.sin(2 * math.pi * i / 139), 3) for i in range(139)]
pts = ring + along(poly(mart), 220, 0) + along(poly(rash), 220, 1)
far = lambda v: max(poly(v), key=lambda p: math.dist(p, (cx, cy)))
field("player-radar", pts, [(120, 60, "Martinelli", "middle"), (880, 60, "Rashford", "middle")], r=6.5)
charts["player-radar"] = {"metrics": [
    {"name": m, "martinelli": a, "rashford": b, "lo": round(l, 3), "hi": round(h, 3)}
    for m, a, b, l, h in zip(metrics, mart, rash, lo, hi)]}

# 6. Sales against budget ------------------------------------------------------
s = pd.read_csv(find("Sales*/FACT_InternetSales.csv"), encoding="utf-8-sig")
pr = pd.read_csv(find("Sales*/DIM_Product.csv"), encoding="utf-8-sig")
sheet = zipfile.ZipFile(find("Sales*/FACT_SalesBudget.xlsx")).read("xl/worksheets/sheet1.xml").decode()
budget = [float(v) for v in re.findall(r'<c r="B\d+"[^>]*><v>([\d.]+)</v>', sheet)][1:25]
s["month"] = s.OrderDateKey // 100
monthly = s[s.month < 202401].groupby("month").SalesAmount.sum()
assert len(monthly) == 24 and len(budget) == 24
per = monthly.sum() / N
pts, labels = [], []
for i, (n, amt, b) in enumerate(zip(share(monthly), monthly, budget)):
    for j in range(n):
        pts.append((36 + i * 40.4 + (j % 2) * 17, 715 - (j // 2) * 17 * 1.5, 1 if amt < b else 0))
for i, t in [(0, "Year 1"), (12, "Year 2")]:
    labels.append((36 + i * 40.4 - 8, 765, t, "start"))
field("sales-dashboard", pts, labels, r=7.6)
x = s.merge(pr, on="ProductKey")
charts["sales-dashboard"] = {
    "perDot": round(per),
    "months": [{"i": i, "sales": round(a), "budget": round(b)} for i, (a, b) in enumerate(zip(monthly, budget))],
    "categories": [{"name": n, "sales": round(v)} for n, v in
                   x.groupby("Product Category").SalesAmount.sum().sort_values(ascending=False).items()],
    "orders": int(s.SalesOrderNumber.nunique()), "customers": int(s.CustomerKey.nunique()),
}

# 7. British Airways ratings ---------------------------------------------------
ba = pd.read_csv(find("British*/ba_reviews.csv"))
hist = ba.rating.value_counts().reindex(range(1, 11)).to_list()
pts, labels = [], []
for i, n in enumerate(share(hist)):
    for j in range(n):
        pts.append((35 + i * 97 + (j % 5) * 17, 705 - (j // 5) * 17, 1 if i == 0 else 0))
    labels.append((35 + i * 97 + 34, 752, str(i + 1), "middle"))
field("british-airways-reviews", pts, labels, r=7.4)
aspects = {"cabin_staff_service": "Cabin staff", "ground_service": "Ground service", "seat_comfort": "Seat comfort",
           "value_for_money": "Value for money", "food_beverages": "Food and drink", "entertainment": "Entertainment"}
ba["year"] = pd.to_datetime(ba.date, dayfirst=True).dt.year
charts["british-airways-reviews"] = {
    "n": len(ba), "ratings": hist, "mean": round(ba.rating.mean(), 2),
    "recommend": round(float((ba.recommended == "yes").mean()), 3),
    "aspects": [{"name": t, "raw": round(float(ba[c].mean()), 2), "clean": round(float(ba[c][ba[c] > 0].mean()), 2),
                 "missing": int((ba[c] <= 0).sum())} for c, t in aspects.items()],
    "years": [{"year": int(y), "mean": round(float(g.rating.mean()), 2), "n": len(g)} for y, g in ba.groupby("year")],
}

# 8. Billionaires: the 579 richest ---------------------------------------------
w = pd.read_csv(find("Explor*/billionaires_data.csv"))
t = w.nlargest(N, "wealth", keep="first")
wx = lambda a: 60 + (a - 25) / 77 * 900
wy = lambda v: 715 - (math.log10(v / 1000) - math.log10(t.wealth.min() / 1000)) / (math.log10(230) - math.log10(t.wealth.min() / 1000)) * 680
rich = t.iloc[0]
field("billionaire-wealth", [(wx(a), wy(v), 1 if g == "F" else 0) for a, v, g in zip(t.age, t.wealth, t.gender)],
      [(960, 775, "Age", "end"), (40, 14, "Fortune", "start"),
       (wx(rich.age) - 24, wy(rich.wealth) + 8, "Bernard Arnault", "end")], r=8)
num = w[["wealth", "gdp_country", "tax_revenue", "cpi_country"]].apply(pd.to_numeric, errors="coerce").dropna()
A = np.column_stack([np.ones(len(num)), num.iloc[:, 1:].apply(lambda c: (c - c.mean()) / c.std())])
res = num.wealth - A @ np.linalg.lstsq(A, num.wealth, rcond=None)[0]
charts["billionaire-wealth"] = {
    "n": len(w), "women": int((w.gender == "F").sum()), "womenTop": int((t.gender == "F").sum()),
    "r2": round(float(1 - (res ** 2).sum() / ((num.wealth - num.wealth.mean()) ** 2).sum()), 4), "rows": len(num),
    "corr": {c: round(float(num.wealth.corr(num[c])), 3) for c in num.columns[1:]},
    "industries": [{"name": i.replace("&", "and"), "total": round(g.wealth.sum() / 1e6, 2), "people": len(g)}
                   for i, g in sorted(w.groupby("industry"), key=lambda q: -q[1].wealth.sum())][:10],
    "points": [[p.replace(" & family", " and family"), int(a), round(v / 1000, 1), i.replace("&", "and"), int(g == "F")]
               for p, a, v, i, g in zip(t.full_name, t.age, t.wealth, t.industry, t.gender)],
}

# 9. Gym schema: 33 columns, 14 dots each, plus 5 links -------------------------
qmd = open(find("Gym*/Database-project.qmd"), encoding="utf-8").read()
tables = {}
for name, body in re.findall(r"CREATE TABLE IF NOT EXISTS (\w+) \((.*?)\n\s*\)\s*'''", qmd, re.S):
    if name in tables:
        continue
    cols_ = re.findall(r"^\s*(\w+) (INT|VARCHAR|DECIMAL|DATE|TIME)", body, re.M)
    fks = dict(re.findall(r"FOREIGN KEY \((\w+)\) REFERENCES (\w+)", body))
    pk = re.search(r"(\w+) INT PRIMARY KEY", body).group(1)
    tables[name] = {"columns": [{"name": c, "type": ty, "key": "pk" if c == pk else "fk" if c in fks else ""} for c, ty in cols_], "fks": fks}
ncols, links = sum(len(v["columns"]) for v in tables.values()), [(a, c, b) for a, v in tables.items() for c, b in v["fks"].items()]
print("gym", {k: len(v["columns"]) for k, v in tables.items()}, "links", len(links))
pos = {"MembershipPlans": (40, 90), "Members": (40, 400), "Attendance": (390, 560), "Classes": (390, 200),
       "Trainers": (740, 400), "ClassSchedules": (740, 90)}
step, rowh = 17, 32
per_row = 14
pts, labels, at = [], [], {}
for name, (px, py) in pos.items():
    for r_, c in enumerate(tables[name]["columns"]):
        at[name, c["name"]] = (px, py + r_ * rowh)
        if c["key"] == "pk":
            at[name, "pk"] = (px, py + r_ * rowh)
        pts += [(px + i * step, py + r_ * rowh, 1 if c["key"] == "fk" else 0) for i in range(per_row)]
    labels.append((px - 8, py - 30, re.sub(r"(?<!^)([A-Z])", r" \1", name).capitalize(), "start"))
left = N - len(pts)
width = (per_row - 1) * step
for (a, c, b), n in zip(links, share([1] * len(links), left)):
    (ax, ay), (bx, by) = at[a, c], at[b, "pk"]
    if abs(ax - bx) < 5:           # same column: straight up the right-hand side
        ax = bx = ax + width + 26
    elif bx > ax:
        ax += width + 22; bx -= 22
    else:
        ax -= 22; bx += width + 22
    for i in range(n):
        q = i / (n - 1)
        pts.append((ax + (bx - ax) * q, ay + (by - ay) * (q * q * (3 - 2 * q)), 3))
field("gym-database", pts, labels, r=6.5)
charts["gym-database"] = {"tables": [{"name": k, "columns": v["columns"]} for k, v in tables.items()],
                          "links": [{"from": a, "column": c, "to": b} for a, c, b in links]}

# Pair dots between layouts by sweeping left to right, so moves stay short.
for slug, fl in fields.items():
    fl["p"].sort(key=lambda p: (round(p[0] / 60), p[1]))

os.makedirs(OUT, exist_ok=True)
for n_, d in (("fields", fields), ("charts", charts)):
    with open(os.path.join(OUT, n_ + ".json"), "w", encoding="utf-8") as fh:
        json.dump(d, fh, ensure_ascii=False, separators=(",", ":"))
    print(n_, os.path.getsize(os.path.join(OUT, n_ + ".json")) // 1024, "KB")
brief = {k: {a: b for a, b in v.items() if a != "points"} for k, v in charts.items()}
print(json.dumps(brief, ensure_ascii=False)[:7000])
