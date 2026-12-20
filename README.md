# Student-Stress-Level-Data-Mining

This repository contains the final project for BINUS COMP6140001 Data Mining (Group 2). The project applies the Knowledge Discovery in Databases (KDD) process to a self-reported survey of university students in Bangladesh and trains supervised classifiers to predict each student's stress level as Low, Medium, or High. The goal is to help university counselling units identify students at risk early so that preventive support can be offered before stress escalates. Five models are compared (Random Forest, Gaussian Naive Bayes, Decision Tree, SVM, and XGBoost), with macro F1 as the primary metric and High-stress recall as the secondary metric, because missing a high-stress student is the costliest error.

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

| No | Name | NIM |
|----|------|-----|
| 1 | Carrisa Ferly Widjaya | 2802513893 |
| 2 | Elbert Tany | 2802423020 |
| 3 | Erika Bakri | 2802514372 |
| 4 | Karnelia Lengkong | 2802489042 |
| 5 | Mercedes | 2802425764 |
| 6 | Yovela Mulyawan | 2802429674 |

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
- **Size:** 3,000 responses, 19 columns
- **Population:** Students from private, public, and national universities in Bangladesh
- **Quality:** No missing values and no duplicate rows

### 4.1 Data Dictionary

| Column | Group | Type | Range / Values |
|--------|-------|------|----------------|
| Timestamp | Metadata | Datetime | Dropped (not a predictor) |
| Age | Demographic | Numeric | 19 to 24 |
| Gender | Demographic | Categorical | Male, Female |
| Study_Hours | Academic | Numeric | 0 to 9 hours per day |
| Class_Attendance | Academic | Numeric | Percentage |
| Tuition | Academic | Categorical | Yes, No (private coaching) |
| Exam_Frequency | Academic | Numeric | 1 to 9 per semester |
| Assignment_Load | Academic | Numeric | 1 to 9 scale |
| Sleep_Hours | Lifestyle | Numeric | 4 to 9 hours per day |
| Physical_Exercise | Lifestyle | Categorical | Yes, No (the form asked for hours per week, but the values are Yes/No) |
| Social_Media_Use | Lifestyle | Numeric | Hours per day |
| Screen_Time | Lifestyle | Numeric | Hours per day |
| Family_Income_Level | Socio-psychological | Ordinal | Low, Medium, High |
| Peer_Pressure | Socio-psychological | Numeric | 1 to 9 |
| Family_Support | Socio-psychological | Numeric | 1 to 9 |
| Anxiety_Level | Socio-psychological | Numeric | 1 to 9 |
| University_Type | Demographic | Categorical | Private, Public, National |
| Stress_Score | Target-derived | Numeric | -9 to 33 (dropped, see leakage note) |
| Stress_Level | Target | Categorical | Low, Medium, High |

### 4.2 Class Distribution

| Stress_Level | Count | Share |
|--------------|-------|-------|
| Medium | 1,431 | 47.7% |
| Low | 1,243 | 41.4% |
| High | 326 | 10.9% |

The classes are imbalanced. High stress is the minority class, which is why macro-averaged metrics and class weighting are used (see Sections 5 and 7).

### 4.3 Leakage Note

`Stress_Score` deterministically defines `Stress_Level`: scores of 10 or below are Low, 11 to 20 are Medium, and 21 or above are High. Keeping it as a feature would let the models recover the label directly, giving near 100% accuracy that carries no real predictive meaning. `Stress_Score` is therefore dropped during selection. Only the self-reported factors are used to predict stress level.

## 5. Methodology

The project follows the KDD process.

1. **Selection.** Raw Google Form headers are renamed to clean column names. `Timestamp` and `Stress_Score` are dropped (leakage). The target is `Stress_Level`.
2. **Preprocessing.** Checks for missing values, duplicate rows, out-of-range values, and outliers (IQR rule). The dataset passed the missing and duplicate checks.
3. **Transformation.** All transformations run inside a scikit-learn `ColumnTransformer` and `Pipeline`, so they are fit only on training folds.
   - Binary encoding: `Gender`, `Tuition`, `Physical_Exercise`.
   - Ordinal encoding: `Family_Income_Level`.
   - One-hot encoding: `University_Type`.
   - `StandardScaler` on numeric features.
   - Target encoding: Low = 0, Medium = 1, High = 2.
   - Stratified 80/20 train-test split.
4. **Data Mining.** Models are trained on the training set.
   - Dummy baseline (most-frequent class) as a reference point.
   - Random Forest, Gaussian Naive Bayes, Decision Tree, SVM, and XGBoost.
   - Hyperparameters tuned with `GridSearchCV` using 5-fold `StratifiedKFold` cross-validation, scored on macro F1.
   - Class imbalance handled with `class_weight='balanced'` (or balanced sample weights for XGBoost).
5. **Interpretation and Evaluation.** Models are scored on the held-out test set and analysed.
   - Accuracy, macro precision, macro recall, and macro F1.
   - High-class recall and precision.
   - Confusion matrices and analysis of missed High-stress students.
   - Train versus test comparison to check overfitting.
   - Feature importance (Random Forest and XGBoost) and permutation importance.

## 6. Models

| Model | Why it was chosen |
|-------|-------------------|
| Random Forest | Bagging ensemble of decision trees that is robust to noise and provides feature importance. |
| Gaussian Naive Bayes | Fast probabilistic baseline that assumes conditionally independent features. |
| Decision Tree | Interpretable model whose splits can be read as explicit rules for counsellors. |
| SVM | Margin-based classifier that can model non-linear boundaries through a kernel. |
| XGBoost | Gradient boosting with regularization, strong and widely used on tabular data. |

Decision Tree, Random Forest, and XGBoost represent three approaches to tree-based learning: a single tree, bagging of many trees in parallel, and boosting of trees in sequence.

## 7. Evaluation Metrics

Let $K = 3$ be the number of classes. For class $c$, $TP_c$, $FP_c$, and $FN_c$ are true positives, false positives, and false negatives.

- **Accuracy** = (number of correct predictions) / (total predictions)
- **Precision (class c)** = $TP_c / (TP_c + FP_c)$
- **Recall (class c)** = $TP_c / (TP_c + FN_c)$
- **F1 (class c)** = $2 \cdot \text{Precision}_c \cdot \text{Recall}_c / (\text{Precision}_c + \text{Recall}_c)$
- **Macro F1** = $\frac{1}{K} \sum_{c} \text{F1}_c$
- **High-stress recall** = $TP_{\text{High}} / (TP_{\text{High}} + FN_{\text{High}})$
- **ROC-AUC (one-vs-rest)**: area under the ROC curve for each class against the rest, averaged across classes.

Metric rationale:

- **Macro F1 (primary).** Each class receives equal weight regardless of size, so the model cannot score well by favouring the dominant Medium class. High stress is only about 11% of the data.
- **High-stress recall (secondary).** Missing a high-stress student who needs support is the most costly error, so recall on the High class is tracked explicitly.
- **Accuracy (reported, not primary).** Under this class distribution, accuracy can look acceptable even when the High class is poorly predicted.

## 8. Results

All numbers below come from `results/` (test set: 600 students, 65 High; stratified 80/20 split, seed 42). Figures are in `figures/`.

### Test-set comparison (tuned models)

| Model | Accuracy | Macro Precision | Macro Recall | **Macro F1** | High Recall | High Precision |
|---|---|---|---|---|---|---|---|
| Random Forest | 0.867 | 0.872 | 0.827 | 0.846 | 0.708 | 0.885 |
| Naive Bayes | 0.912 | 0.860 | 0.924 | 0.883 | 0.954 | 0.667 |
| Decision Tree | 0.713 | 0.681 | 0.710 | 0.693 | 0.692 | 0.570 | 
| **SVM (linear, C=10)** | **1.000** | **1.000** | **1.000** | **1.000** | **1.000** | **1.000** | 
| XGBoost | 0.912 | 0.891 | 0.904 | 0.897 | 0.877 | 0.826 | 

### 5-fold CV macro F1 on the training set (mean ± std)

| Model | Baseline | Tuned (GridSearchCV, macro F1) |
|---|---|---|
| Random Forest | 0.729 ± 0.020 | 0.826 ± 0.024 |
| Naive Bayes | 0.728 ± 0.016 | 0.847 ± 0.021 |
| Decision Tree | 0.687 ± 0.035 | 0.713 ± 0.014 |
| SVM | 0.914 ± 0.014 | 1.000 ± 0.000 |
| XGBoost | 0.831 ± 0.007 | 0.892 ± 0.018 |

Best hyperparameters are in `results/best_params.json`.

### Key findings

- **Best model: the linear SVM.** It has the best CV macro F1 and test macro F1, and it misses 0 of the 65 High-stress students. XGBoost (macro F1 0.897, High recall 0.877) is the strongest non-linear model.
- **Why the SVM is perfect:** `Stress_Score` turns out to be an exact linear function of 8 of the 16 predictors. This holds for all 3,000 rows:
  `Stress_Score = Exam_Frequency + Assignment_Load + Social_Media_Use + Screen_Time + Anxiety_Level − Sleep_Hours − Family_Support − 2·Physical_Exercise(Yes)`
  Since `Stress_Level` is a threshold of that score, the classes can be separated by straight lines, and a linear model recovers the rule exactly. This is not leakage: `Stress_Score` is dropped and the train and test sets don't overlap. It is, however, strong evidence that the dataset is **synthetic or rule-generated**. Further signs: timestamps are evenly spaced, features are near-uniform with near-zero correlation, and some rows are inconsistent (social media hours above total screen time). Treat the 1.000 as an upper bound, not as how the model would perform on real data.
- **Stress drivers:** Screen time, assignment load, exam frequency, social media use and anxiety raise stress. Family support, sleep and physical exercise lower it. Age, gender, study hours, attendance, peer pressure, tuition, family income and university type have **no** effect.
- **Imbalance handling matters:** Untuned models catch few High-stress students (CV High recall 0.25 for Naive Bayes, 0.30 for Random Forest). Balanced class weights or priors raise this to 0.91 and 0.65.
- **Error pattern:** Every missed High-stress student is predicted as **Medium**; no model ever predicts High as Low. Tree models handle a weighted-sum rule poorly: the Decision Tree has the largest train–test gap (0.246).

## 9. Repository Structure

```
Student-Stress-Level-Data-Mining/
├── README.md                     # Project documentation (this file)
├── raw_google_form_export.csv    # Raw survey data (3,000 responses, 19 columns)
├── student_stress_kdd.ipynb      # Full KDD workflow notebook
├── requirements.txt              # Pinned Python dependencies
├── setup_env.sh                  # Environment setup script
├── .gitignore                    # Git ignore rules
├── figures/                      # Exported plots (confusion matrices, ROC/PR curves, importances)
├── results/
│   ├── model_comparison.csv      # Test-set metrics for all models
│   ├── cv_results.csv            # Cross-validation results from GridSearchCV
│   └── best_params.json          # Best hyperparameters per model
└── .venv/                        # Local virtual environment (git-ignored)
```

## 10. How to Run

### 10.1 Setup

```bash
./setup_env.sh
```

This creates a self-contained `.venv` from `requirements.txt` using Python 3.9 or newer. No Homebrew installation is required. On macOS, the script reuses the libomp library bundled with scikit-learn for XGBoost by copying it next to `libxgboost.dylib` inside the virtual environment and ad-hoc re-signing it. It also registers a Jupyter kernel named **Python (student-stress)**.

Pinned versions:

| Package | Version |
|---------|---------|
| pandas | 2.3.3 |
| numpy | 2.0.2 |
| scikit-learn | 1.6.1 |
| xgboost | 2.1.4 |
| matplotlib | 3.9.4 |
| seaborn | 0.13.2 |

The random seed is fixed at 42 for reproducibility.

### 10.2 Run Interactively

```bash
source .venv/bin/activate
jupyter notebook student_stress_kdd.ipynb
```

Select the kernel **Python (student-stress)** when the notebook opens.

### 10.3 Run Headless

```bash
.venv/bin/jupyter nbconvert --to notebook --execute --inplace student_stress_kdd.ipynb
```

## 11. Appendix and Links

| Item | Link |
|------|------|
| Presentation slides | (https://canva.link/awteyveu8zxk8ge)|
| Dataset | [Mendeley Data, rc5htd5dfr/1](https://data.mendeley.com/datasets/rc5htd5dfr/1) |
| Source code | (https://github.com/yovelaaaa/Student-Stress-Level-Data-Mining) |

## 12. References

1. GeeksforGeeks, "KDD Process in Data Mining." [https://www.geeksforgeeks.org/dbms/kdd-process-in-data-mining/](https://www.geeksforgeeks.org/dbms/kdd-process-in-data-mining/)
2. GeeksforGeeks, "Metrics for Machine Learning Model" (Evaluation Metrics in ML). [https://www.geeksforgeeks.org/machine-learning/metrics-for-machine-learning-model/](https://www.geeksforgeeks.org/machine-learning/metrics-for-machine-learning-model/)
3. GeeksforGeeks, "Confusion Matrix in Machine Learning." [https://www.geeksforgeeks.org/machine-learning/confusion-matrix-machine-learning/](https://www.geeksforgeeks.org/machine-learning/confusion-matrix-machine-learning/)
4. G. Barbayannis et al., "Academic Stress and Mental Well-Being in College Students: Correlations, Affected Groups, and COVID-19," *Frontiers in Psychology*, vol. 13, 886344, 2022. doi:[10.3389/fpsyg.2022.886344](https://doi.org/10.3389/fpsyg.2022.886344)
