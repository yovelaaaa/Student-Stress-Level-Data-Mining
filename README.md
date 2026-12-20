# Student-Stress-Level-Data-Mining

The project applies the Knowledge Discovery in Databases (KDD) process to a self-reported survey of university students in Bangladesh and trains supervised classifiers to predict each student's stress level as Low, Medium, or High. The goal is to help university counselling units identify students at risk early so that preventive support can be offered before stress escalates. Five models are compared (Random Forest, Gaussian Naive Bayes, Decision Tree, SVM, and XGBoost), with macro F1 as the primary metric and High-stress recall as the secondary metric, because missing a high-stress student is the costliest error.

**Live demo:** [StressLab](https://student-stress-lab.vercel.app/) - try sample student profiles and compare stress predictions from the five trained models.

## 1. Run the web app

Use Node.js 22.13 or later. Open the local address Vite prints.

```sh
cd web
npm ci
npm run dev
```

The landing page offers three sample profiles. Choose a quiet weekend, a late study night or exam week to load its inputs. Reset restores the selected example. The predictor starts with the linear SVM. Change the eight inputs, then choose **Compare models** to see all five predictions for the same profile. The experiment page shows the archived test scores, cross-validation results and feature importance. Predictions run in the browser. The app does not send profile values to a server.

The notebook trained on 16 predictors. The app fixes the eight with zero SVM permutation importance at their training medians or modes. Other models can use those inputs. The survey labels follow an exact scoring rule, so the app is a classroom demonstration and cannot assess a person's health.

Run `npm test` for prediction checks and `npm run build` to produce `web/dist`. To regenerate the bundled models, run `.venv/bin/python scripts/export_models.py` at the repository root after setting up the Python environment. The exporter runs setup cells from the trusted notebook and uses the saved best parameters. It compares JavaScript and Python predictions on all 600 test profiles with the same eight fixed inputs. The repository contains no original fitted checkpoints. Local refits can differ slightly from archived scores.

## 2. Group Members

| No | Name                  | NIM        |
| -- | --------------------- | ---------- |
| 1  | Carrisa Ferly Widjaya | 2802513893 |
| 2  | Elbert Tany           | 2802423020 |
| 3  | Erika Bakri           | 2802514372 |
| 4  | Karnelia Lengkong     | 2802489042 |
| 5  | Mercedes              | 2802425764 |
| 6  | Yovela Mulyawan       | 2802429674 |

## 3. Case Study and Objectives

Student stress affects academic performance, mental well-being, and retention. Counselling units usually reach students only after problems become visible, which limits what they can do. This project asks whether stress level can be predicted from self-reported academic, lifestyle, and socio-psychological factors.

Objectives:

- Apply the full KDD workflow (selection, preprocessing, transformation, data mining, interpretation and evaluation) to a student stress dataset.
- Build a leakage-free three-class classifier for Low, Medium, and High stress.
- Compare five classification algorithms under identical preprocessing, cross-validation, and tuning.
- Identify which factors drive predictions, so that findings can be translated into counselling actions.

## 4. Dataset

- **Name:** University Student Stress Dataset (University of Rajshahi)
- **Source:** [https://data.mendeley.com/datasets/rc5htd5dfr/1](https://data.mendeley.com/datasets/rc5htd5dfr/1)
- **File:** `raw_google_form_export.csv`
- **Size:** 3,000 responses, 19 columns (16 predictors + 1 target after dropping `Timestamp` and `Stress_Score`)
- **Population:** Students from private, public, and national universities in Bangladesh
- **Quality:** No missing values, no duplicate rows, no IQR outliers, and consistent category labels. Some answers contradict each other: 729 students report more social media hours than total screen time, and 152 students have study + sleep + screen time above 24 hours. These rows are kept and reported as a limitation.

### 4.1 Data Dictionary

| Column              | Group               | Type        | Range / Values                                                         |
| ------------------- | ------------------- | ----------- | ---------------------------------------------------------------------- |
| Timestamp           | Metadata            | Datetime    | Dropped (not a predictor)                                              |
| Age                 | Demographic         | Numeric     | 19 to 24                                                               |
| Gender              | Demographic         | Categorical | Male, Female                                                           |
| Study_Hours         | Academic            | Numeric     | 0 to 9 hours per day                                                   |
| Class_Attendance    | Academic            | Numeric     | Percentage                                                             |
| Tuition             | Academic            | Categorical | Yes, No (private coaching)                                             |
| Exam_Frequency      | Academic            | Numeric     | 1 to 9 per semester                                                    |
| Assignment_Load     | Academic            | Numeric     | 1 to 9 scale                                                           |
| Sleep_Hours         | Lifestyle           | Numeric     | 4 to 9 hours per day                                                   |
| Physical_Exercise   | Lifestyle           | Categorical | Yes, No (the form asked for hours per week, but the values are Yes/No) |
| Social_Media_Use    | Lifestyle           | Numeric     | Hours per day                                                          |
| Screen_Time         | Lifestyle           | Numeric     | Hours per day                                                          |
| Family_Income_Level | Socio-psychological | Ordinal     | Low, Medium, High                                                      |
| Peer_Pressure       | Socio-psychological | Numeric     | 1 to 9                                                                 |
| Family_Support      | Socio-psychological | Numeric     | 1 to 9                                                                 |
| Anxiety_Level       | Socio-psychological | Numeric     | 1 to 9                                                                 |
| University_Type     | Demographic         | Categorical | Private, Public, National                                              |
| Stress_Score        | Target-derived      | Numeric     | -9 to 33 (dropped, see leakage note)                                   |
| Stress_Level        | Target              | Categorical | Low, Medium, High                                                      |

### 4.2 Class Distribution

| Stress_Level | Count | Share |
| ------------ | ----- | ----- |
| Medium       | 1,431 | 47.7% |
| Low          | 1,243 | 41.4% |
| High         | 326   | 10.9% |

The classes are imbalanced. High stress is the minority class, which is why macro-averaged metrics, stratified splitting, and imbalance options during tuning are used (see Sections 5 and 7).

### 4.3 Leakage Note

`Stress_Score` deterministically defines `Stress_Level`: scores of 10 or below are Low, 11 to 20 are Medium, and 21 or above are High. Keeping it as a feature would let the models recover the label directly, giving near 100% accuracy that carries no real predictive meaning. `Stress_Score` is therefore dropped during selection. Only the self-reported factors are used to predict stress level.

## 5. Methodology

The project follows the KDD process.

1. **Selection.** Raw Google Form headers are renamed to clean column names. `Timestamp` and `Stress_Score` are dropped (leakage). The target is `Stress_Level`.
2. **Preprocessing.** Checks for missing values, duplicate rows, out-of-range values, logical inconsistencies, outliers (IQR rule), and category label consistency. The dataset passed the missing, duplicate, range, and outlier checks, so no cleaning was needed.
3. **Exploratory Data Analysis.** Target distribution, numeric features and categorical features by stress level, and Spearman correlation of each feature with stress.
4. **Transformation.** All transformations run inside a scikit-learn `ColumnTransformer` and `Pipeline`, so they are fit only on training folds.
   - Binary encoding: `Gender`, `Tuition`, `Physical_Exercise`.
   - Ordinal encoding: `Family_Income_Level`.
   - One-hot encoding: `University_Type`.
   - `StandardScaler` on the 11 numeric features.
   - Target encoding: Low = 0, Medium = 1, High = 2.
   - Stratified 80/20 split (2,400 train, 600 test).
5. **Data Mining.** Models are trained on the training set only.
   - Baseline: the five classifiers with near-default parameters, evaluated with 5-fold `StratifiedKFold` cross-validation.
   - Tuning: `GridSearchCV` with 5-fold `StratifiedKFold`, `refit` and selection on macro F1 (accuracy and High recall are tracked in the same run).
   - Class imbalance is handled as part of the tuning grids: `class_weight` (`None` or `balanced`) for Decision Tree, Random Forest, and SVM; class priors (empirical or uniform) for Gaussian Naive Bayes; and balanced sample weights (`compute_sample_weight`) for XGBoost, which is always applied.
6. **Interpretation and Evaluation.** Tuned models are scored once on the held-out test set.
   - Accuracy, macro precision, macro recall, macro F1, weighted F1, High-class recall and precision.
   - Classification reports and confusion matrices.
   - High-stress miss analysis (where missed High students go, and false alarms).
   - Train versus CV versus test macro F1 to check overfitting.
   - Best model chosen by highest CV macro F1; the test set is used only as confirmation.
   - Leakage audit of the perfect SVM score (linear regression of `Stress_Score` on the predictors, used as a diagnostic only).
   - Permutation importance of the best model on the test set, rolled up to feature groups.
   - Demo predictions for three hypothetical student profiles.

## 6. Models

| Model                | Why it was chosen                                                               |
| -------------------- | ------------------------------------------------------------------------------- |
| Random Forest        | Bagging ensemble of decision trees that is robust to noise.                     |
| Gaussian Naive Bayes | Fast probabilistic baseline that assumes conditionally independent features.    |
| Decision Tree        | Interpretable model whose splits can be read as explicit rules for counsellors. |
| SVM                  | Margin-based classifier; both RBF and linear kernels are searched.              |
| XGBoost              | Gradient boosting with regularization, strong and widely used on tabular data.  |

Decision Tree, Random Forest, and XGBoost represent three approaches to tree-based learning: a single tree, bagging of many trees in parallel, and boosting of trees in sequence.

## 7. Evaluation Metrics

Let $K = 3$ be the number of classes. For class $c$, $TP_c$, $FP_c$, and $FN_c$ are true positives, false positives, and false negatives.

- **Accuracy** = (number of correct predictions) / (total predictions)
- **Precision (class c)** = $TP_c / (TP_c + FP_c)$
- **Recall (class c)** = $TP_c / (TP_c + FN_c)$
- **F1 (class c)** = $2 \cdot \text{Precision}_c \cdot \text{Recall}_c / (\text{Precision}_c + \text{Recall}_c)$
- **Macro F1** = $\frac{1}{K} \sum_{c} \text{F1}_c$
- **Weighted F1**: per-class F1 averaged by class size (reported for reference)
- **High-stress recall** = $TP_{\text{High}} / (TP_{\text{High}} + FN_{\text{High}})$
- **High-stress precision** = $TP_{\text{High}} / (TP_{\text{High}} + FP_{\text{High}})$

Metric rationale:

- **Macro F1 (primary).** Each class receives equal weight regardless of size, so the model cannot score well by favouring the dominant Medium class. High stress is only about 11% of the data.
- **High-stress recall (secondary).** Missing a high-stress student who needs support is the most costly error, so recall on the High class is tracked explicitly.
- **Accuracy (reported, not primary).** Under this class distribution, accuracy can look acceptable even when the High class is poorly predicted.

## 8. Results

All numbers below come from the notebook outputs and `results/` (test set: 600 students, 65 High; stratified 80/20 split, seed 42). Figures are in `figures/`.

### Test-set comparison (tuned models)

| Model                        | Accuracy        | Macro Precision | Macro Recall    | **Macro F1** | High Recall     | High Precision  |
| ---------------------------- | --------------- | --------------- | --------------- | ------------------ | --------------- | --------------- |
| Random Forest                | 0.863           | 0.865           | 0.821           | 0.840              | 0.692           | 0.865           |
| Naive Bayes                  | 0.912           | 0.860           | 0.924           | 0.883              | 0.954           | 0.667           |
| Decision Tree                | 0.723           | 0.703           | 0.688           | 0.695              | 0.585           | 0.633           |
| **SVM (linear, C=10)** | **1.000** | **1.000** | **1.000** | **1.000**    | **1.000** | **1.000** |
| XGBoost                      | 0.918           | 0.886           | 0.909           | 0.896              | 0.877           | 0.781           |

### 5-fold CV macro F1 on the training set (mean ± std)

| Model         | Baseline       | Tuned (GridSearchCV, macro F1) |
| ------------- | -------------- | ------------------------------ |
| Random Forest | 0.727 ± 0.020 | 0.827 ± 0.014                 |
| Naive Bayes   | 0.728 ± 0.016 | 0.847 ± 0.021                 |
| Decision Tree | 0.687 ± 0.035 | 0.709 ± 0.013                 |
| SVM           | 0.914 ± 0.014 | 1.000 ± 0.000                 |
| XGBoost       | 0.836 ± 0.025 | 0.891 ± 0.016                 |

Baselines use near-default parameters (the baseline SVM uses the RBF kernel). Best hyperparameters are in `results/best_params.json`.

### High-stress miss analysis (test set, 65 High students)

| Model         | High missed | Miss rate | False High alarms |
| ------------- | ----------- | --------- | ----------------- |
| SVM           | 0           | 0.0%      | 0                 |
| Naive Bayes   | 3           | 4.6%      | 31                |
| XGBoost       | 8           | 12.3%     | 16                |
| Random Forest | 20          | 30.8%     | 7                 |
| Decision Tree | 27          | 41.5%     | 22                |

Every missed High-stress student is predicted as **Medium**; no model ever predicts High as Low.

### Key findings

- **Best model: the linear SVM.** It has the best CV macro F1 and test macro F1, and it misses 0 of the 65 High-stress students. XGBoost (macro F1 0.896, High recall 0.877) is the strongest non-linear model, and Naive Bayes has the highest High recall among the non-SVM models (0.954) at the cost of precision (0.667). The best model is selected by CV macro F1 only; the test set is used as confirmation. The SVM also beats XGBoost in 5 of 5 CV folds (mean per-fold macro F1 gap +0.109).
- **Why the SVM is perfect:** A leakage audit confirms that `Stress_Score` is not in the model inputs and that train and test rows do not overlap. A plain linear regression fit on the training set reproduces `Stress_Score` on the test set exactly (R² of 1.0, errors at machine precision), and applying the published thresholds to the predicted score reproduces the labels. `Stress_Score` is an exact linear function of 8 of the 16 predictors:
  `Stress_Score = Exam_Frequency + Assignment_Load + Social_Media_Use + Screen_Time + Anxiety_Level − Sleep_Hours − Family_Support − 2·Physical_Exercise(Yes)`
  Since `Stress_Level` is a threshold of that score, the classes can be separated by straight lines, and a linear model recovers the rule exactly. This is not leakage, but it is strong evidence that the dataset is **synthetic or rule-generated**. Further signs: timestamps are evenly spaced, features are near-uniform with near-zero correlation (largest feature-feature |ρ| about 0.04), and some rows are inconsistent. Treat the 1.000 as an upper bound, not as how the model would perform on real data. The realistic expectation is closer to the 0.85 to 0.90 macro F1 of the non-linear models, or lower.
- **Stress drivers (permutation importance of the SVM on the test set):** Screen_Time (0.36), Assignment_Load (0.30), Exam_Frequency (0.28), Family_Support (0.28), Anxiety_Level (0.26), Social_Media_Use (0.25), Sleep_Hours (0.17), and Physical_Exercise (0.10). Screen time, assignment load, exam frequency, social media use and anxiety raise stress; family support, sleep and physical exercise lower it. Eight features have exactly zero importance: Age, Study_Hours, Class_Attendance, Peer_Pressure, Gender, Tuition, Family_Income_Level, and University_Type. Screen_Time ranks first not because each hour weighs more, but because it has the widest range of values.
- **Importance by feature group:** Lifestyle about 44%, Academic about 29%, Socio-psychological about 27%, Demographic 0%.
- **Imbalance handling matters:** Untuned baselines catch few High-stress students (CV High recall 0.25 for Naive Bayes, 0.30 for Random Forest, 0.58 for Decision Tree, 0.62 for XGBoost, 0.78 for the RBF SVM). After tuning, High recall rises to 0.91 (Naive Bayes, uniform priors), 0.65 (Random Forest), 0.60 (Decision Tree), and 0.86 (XGBoost). Balanced class weights were chosen for Random Forest and Decision Tree, balanced sample weights are always used for XGBoost, and the SVM chose no class weights.
- **Overfitting:** Tree models handle a weighted-sum rule poorly. The Decision Tree has the largest train–test macro F1 gap (0.305), then Random Forest (0.151) and XGBoost (0.096). Naive Bayes (−0.029) and the linear SVM (0.000) generalize stably.
- **Demo predictions:** Three invented student profiles (balanced, moderate, overloaded) are classified as Low, Medium, and High. Probabilities are close to 1.00 because the Platt-scaled SVM probabilities saturate on perfectly separable data.

### Limitations

- Only Bangladeshi university students; results may not transfer elsewhere.
- The data look synthetic, so performance may be overstated compared with real surveys.
- `Physical_Exercise` is Yes/No although the form asked for hours per week.
- 1 to 9 scales are treated as numeric, and the Low < Medium < High order is not exploited by the classifiers.
- Tuned CV scores are slightly optimistic (the same folds select and score the configuration). Naive Bayes chose `var_smoothing = 0.1`, the edge of its grid. Only a single 80/20 test split was used.
- The data show association, not causation. Use the model as a screening aid for counsellors and pilot it on real campus data before operational use.

## 9. Repository Structure

```
Student-Stress-Level-Data-Mining/
├── README.md                     # Project documentation (this file)
├── raw_google_form_export.csv    # Raw survey data (3,000 responses, 19 columns)
├── student_stress_kdd.ipynb      # Full KDD workflow notebook
├── requirements.txt              # Pinned Python dependencies
├── setup_env.sh                  # Environment setup script
├── .gitignore                    # Git ignore rules
├── figures/                      # Exported plots from the notebook
├── web/                          # StressLab front end (Vite), see Section 1
├── scripts/
│   └── export_models.py          # Exports the trained models for the web app
├── results/
│   ├── model_comparison.csv      # Test-set metrics for all models
│   ├── cv_results.csv            # Baseline and tuned cross-validation results
│   └── best_params.json          # Best hyperparameters per model
└── .venv/                        # Local virtual environment (git-ignored)
```

## 10. How to Run

### 10.1 Setup

```bash
./setup_env.sh
```

This creates a self-contained `.venv` from `requirements.txt` using Python 3.9 or newer. No Homebrew installation is required. On macOS, the script reuses the libomp library bundled with scikit-learn for XGBoost by copying it next to `libxgboost.dylib` inside the virtual environment and ad-hoc re-signing it. It also registers a Jupyter kernel named `student-stress` (shown as **Python (student-stress)**).

Pinned versions:

| Package      | Version |
| ------------ | ------- |
| pandas       | 2.3.3   |
| numpy        | 2.0.2   |
| scikit-learn | 1.6.1   |
| xgboost      | 2.1.4   |
| matplotlib   | 3.9.4   |
| seaborn      | 0.13.2  |

The random seed is fixed at 42 for the split, the CV folds, and all models.

### 10.2 Run Interactively

```bash
source .venv/bin/activate
jupyter notebook student_stress_kdd.ipynb
```

Select the kernel **Python (student-stress)** when the notebook opens.

### 10.3 Run Headless

```bash
.venv/bin/jupyter nbconvert --to notebook --execute --inplace \
  --ExecutePreprocessor.kernel_name=student-stress student_stress_kdd.ipynb
```

## 11. Appendix and Links

| Item                | Link                                                                              |
| ------------------- | --------------------------------------------------------------------------------- |
| Presentation slides | [Canva slides](https://canva.link/awteyveu8zxk8ge)                                 |
| Dataset             | [Mendeley Data, rc5htd5dfr/1](https://data.mendeley.com/datasets/rc5htd5dfr/1)     |
| Web app             | [StressLab](https://student-stress-lab.vercel.app/)                                |
| Source code         | [GitHub repository](https://github.com/yovelaaaa/Student-Stress-Level-Data-Mining) |

## 12. References

1. U. Fayyad, G. Piatetsky-Shapiro, and P. Smyth, "From data mining to knowledge discovery in databases," *AI Magazine*, vol. 17, no. 3, 1996.
2. L. Breiman, "Random forests," *Machine Learning*, vol. 45, pp. 5-32, 2001.
3. T. Chen and C. Guestrin, "XGBoost: a scalable tree boosting system," *KDD '16*, 2016.
4. F. Pedregosa et al., "Scikit-learn: machine learning in Python," *JMLR*, vol. 12, pp. 2825-2830, 2011.
5. G. Barbayannis et al., "Academic Stress and Mental Well-Being in College Students: Correlations, Affected Groups, and COVID-19," *Frontiers in Psychology*, vol. 13, 886344, 2022. doi:[10.3389/fpsyg.2022.886344](https://doi.org/10.3389/fpsyg.2022.886344)
6. GeeksforGeeks, "KDD Process in Data Mining." [https://www.geeksforgeeks.org/dbms/kdd-process-in-data-mining/](https://www.geeksforgeeks.org/dbms/kdd-process-in-data-mining/)
7. GeeksforGeeks, "Metrics for Machine Learning Model." [https://www.geeksforgeeks.org/machine-learning/metrics-for-machine-learning-model/](https://www.geeksforgeeks.org/machine-learning/metrics-for-machine-learning-model/)
8. GeeksforGeeks, "Confusion Matrix in Machine Learning." [https://www.geeksforgeeks.org/machine-learning/confusion-matrix-machine-learning/](https://www.geeksforgeeks.org/machine-learning/confusion-matrix-machine-learning/)
