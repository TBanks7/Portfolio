"""Run the NASA clustering project and save the results this site needs.

Usage:
  python scripts/nigeria_climate.py <folder with the cloned NASA-K-MEANS-CLUSTERING repo>

All the analysis is the project's own code and settings. This script only fixes
k at 5 and writes two small files:
  scripts/raw/nigeria_cells.csv   every grid cell: position, features, group
  scripts/raw/nigeria_scores.csv  silhouette score for each k
Install the project's requirements.txt first. The first run downloads the data.
"""
import os, sys

repo = os.path.abspath(sys.argv[1])
sys.path.insert(0, repo)
import config, data_loader, kmeans_model as km  # noqa: E402

K = 5
RAW = os.path.join(os.path.dirname(os.path.abspath(__file__)), "raw")

config.APPLY_LAND_MASK = False
every = data_loader.load_region_data()
land = data_loader.apply_land_mask(every)
assert len(land) < len(every), "Ocean cells were not removed. Install global-land-mask."

features, coords = km.build_feature_matrix(land)
scaled, _ = km.scale_features(features)
scores = km.find_optimal_k(scaled)
labels = km.order_clusters_by_latitude(km.fit_kmeans(scaled, K).labels_, coords)

cells = coords.join(features)
cells["cluster"] = labels
cells = every[["lat", "lon"]].merge(cells, how="left", on=["lat", "lon"])  # blank rows are sea
cells.round(3).to_csv(os.path.join(RAW, "nigeria_cells.csv"), index=False)
scores.round(4).to_csv(os.path.join(RAW, "nigeria_scores.csv"), index=False)
print(len(land), "land cells,", len(every) - len(land), "sea cells")
