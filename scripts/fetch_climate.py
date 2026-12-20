"""Fetch NASA POWER climate normals (2001-2025) for evenly spaced land points.

Usage: python scripts/fetch_climate.py [output.csv]

Points come from a Fibonacci sphere, so each one stands for the same area of the
globe. Ocean and Antarctica are dropped. Source: https://power.larc.nasa.gov
"""
import csv, json, math, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor

TARGET = 579  # one dot per point in the site's 579-dot field
PARAMS = "T2M,PRECTOTCORR,RH2M,WS10M,ALLSKY_SFC_SW_DWN"
MONTHS = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split()
LAND = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson"


def get_json(url, tries=5):
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                return json.load(r)
        except Exception:
            if attempt == tries - 1:
                raise
            time.sleep(2 ** attempt * 2)


def rings():
    for f in get_json(LAND)["features"]:
        g = f["geometry"]
        polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
        for p in polys:
            yield p


def inside(lon, lat, ring):
    hit, j = False, len(ring) - 1
    for i in range(len(ring)):
        (xi, yi), (xj, yj) = ring[i][:2], ring[j][:2]
        if (yi > lat) != (yj > lat) and lon < (xj - xi) * (lat - yi) / (yj - yi) + xi:
            hit = not hit
        j = i
    return hit


def land_points(n, polys):
    out, golden = [], math.pi * (3 - math.sqrt(5))
    for i in range(n):
        lat = math.degrees(math.asin(1 - 2 * (i + 0.5) / n))
        lon = (math.degrees(golden * i) + 180) % 360 - 180
        if lat < -60:
            continue
        if any(inside(lon, lat, p[0]) and not any(inside(lon, lat, h) for h in p[1:]) for p in polys):
            out.append((round(lon, 3), round(lat, 3)))
    return out


def climate(pt):
    lon, lat = pt
    url = ("https://power.larc.nasa.gov/api/temporal/climatology/point?community=AG&format=JSON"
           f"&parameters={PARAMS}&longitude={lon}&latitude={lat}")
    p = get_json(url)["properties"]["parameter"]
    t = [p["T2M"][m] for m in MONTHS]
    return [lon, lat, p["T2M"]["ANN"], round(max(t) - min(t), 2), p["PRECTOTCORR"]["ANN"],
            p["RH2M"]["ANN"], p["WS10M"]["ANN"], p["ALLSKY_SFC_SW_DWN"]["ANN"]]


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "scripts/raw/climate.csv"
    polys = list(rings())
    # Find the sphere density that leaves the target number of land points.
    best = min((land_points(n, polys) for n in range(2080, 2320, 1)), key=lambda p: (len(p) < TARGET, len(p)))
    pts = best[:]
    print("land points", len(pts), flush=True)
    pts = pts[:TARGET] if len(pts) == TARGET else [pts[round(i * (len(pts) - 1) / (TARGET - 1))] for i in range(TARGET)]
    with ThreadPoolExecutor(4) as ex:
        rows = list(ex.map(climate, pts))
    with open(out, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["lon", "lat", "temp", "temp_range", "precip", "humidity", "wind", "solar"])
        w.writerows(rows)
    print("wrote", len(rows), "rows to", out)
