"""Run from the repo root to rebuild the browser models and verify their predictions."""
import json
import subprocess
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.metrics import f1_score

# Reuse the trusted notebook's setup, selection, preprocessing and split verbatim.
cells = json.loads(Path("student_stress_kdd.ipynb").read_text())["cells"]
for index in [1, 3, 15, 16, 19]:
    exec("".join(cells[index]["source"]))

fields = ["Exam_Frequency", "Assignment_Load", "Sleep_Hours", "Social_Media_Use",
          "Screen_Time", "Family_Support", "Anxiety_Level", "Physical_Exercise"]
defaults = {k: int(X_train[k].median()) if k in NUMERIC_COLS else X_train[k].mode()[0]
            for k in FEATURES if k not in fields}
print(defaults)
params = json.loads(Path("results/best_params.json").read_text())
scores = pd.read_csv("results/model_comparison.csv", index_col="model")
models = {}
profiles = X_test.copy()
for key, value in defaults.items():
    profiles[key] = value
expected = {}
for name, clf in baseline_models.items():
    pipe = make_pipe(clf.set_params(**params[name]))
    pipe.fit(X_train, y_train, **({"clf__sample_weight": sw_train} if name == "XGBoost" else {}))
    f1 = f1_score(y_test, pipe.predict(X_test), average="macro")
    print(name, f1)
    if abs(f1 - scores.loc[name, "Macro F1"]) > 0.00001: print("Local refit differs from archived metrics")
    expected[name] = pipe.predict(profiles).astype(int).tolist()
    models[name] = clf

prep = pipe["prep"]
base = prep.transform(profiles.iloc[:1])[0]
indices = [FEATURES.index(k) for k in fields]
scaler = prep.named_transformers_["num"]
data = dict(fields=fields, defaults=defaults, base=base.tolist(), indices=indices,
            mean=scaler.mean_.tolist(), scale=scaler.scale_.tolist())
svm = models["SVM"]
data["svm"] = [svm.coef_.tolist(), svm.intercept_.tolist()]
nb = models["Naive Bayes"]
assert np.allclose(nb.class_prior_, 1/3)
data["bayes"] = [nb.theta_.tolist(), nb.var_.tolist()]

# Resolve every branch on a fixed input once. The browser only evaluates variable splits.
def tree(t, node=0):
    i = int(t.feature[node])
    if i < 0:
        return t.value[node, 0].tolist()
    cut = float(t.threshold[node])
    left, right = t.children_left[node], t.children_right[node]
    if i not in indices:
        return tree(t, left if float(np.float32(base[i])) <= cut else right)
    return [i, cut, tree(t, left), tree(t, right)]

def boost(t):
    if "leaf" in t:
        return t["leaf"]
    i = int(t["split"][1:])
    cut = float(np.float32(t["split_condition"]))
    children = {c["nodeid"]: c for c in t["children"]}
    left, right = children[t["yes"]], children[t["no"]]
    if i not in indices:
        return boost(left if np.float32(base[i]) < cut else right)
    return [i, cut, boost(left), boost(right)]

data["tree"] = tree(models["Decision Tree"].tree_)
data["forest"] = [tree(est.tree_) for est in models["Random Forest"].estimators_]
data["boost"] = [boost(json.loads(t)) for t in models["XGBoost"].get_booster().get_dump(dump_format="json")]
Path("web/src/models.json").write_text(json.dumps(data, separators=(",", ":")))
check = """
import { predict } from './web/src/predict.js'
import { readFileSync } from 'node:fs'
const {rows, expected} = JSON.parse(readFileSync(0, 'utf8'))
rows.forEach((row,i) => {
  const result = predict(row)
  for (const [name, labels] of Object.entries(expected))
    if (result[name] !== ['Low','Medium','High'][labels[i]]) throw Error(name + ' row ' + i)
})
console.log('All 3,000 browser predictions match Python.')
"""
subprocess.run(["node", "--input-type=module", "-e", check], check=True, text=True,
               input=json.dumps(dict(rows=profiles[fields].to_dict("records"), expected=expected)))
