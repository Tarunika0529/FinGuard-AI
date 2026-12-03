from __future__ import annotations

import os
from typing import Any


class MLFraudService:
    """Train and score using XGBoost with proper SMOTE handling."""

    MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'ml', 'model.pkl')

    @staticmethod
    def _import_ml_stack() -> tuple[Any, Any, Any, Any, Any]:
        try:
            import joblib
            import pandas as pd
            from imblearn.over_sampling import SMOTE
            from sklearn.metrics import average_precision_score, precision_score, recall_score
            from sklearn.model_selection import train_test_split
            from xgboost import XGBClassifier
            return joblib, pd, SMOTE, (precision_score, recall_score, average_precision_score), XGBClassifier, train_test_split
        except Exception as exc:  # pragma: no cover
            raise RuntimeError(f'ML dependencies unavailable: {exc}') from exc

    @staticmethod
    def train_and_evaluate(dataset_path: str = 'data/creditcard.csv') -> dict[str, Any]:
        try:
            joblib, pd, SMOTE, metrics, XGBClassifier, train_test_split = MLFraudService._import_ml_stack()
            precision_score_fn, recall_score_fn, average_precision_score_fn = metrics
        except RuntimeError as exc:
            return {'status': 'skipped', 'message': str(exc)}

        try:
            df = pd.read_csv(dataset_path)
        except FileNotFoundError:
            return {'status': 'skipped', 'message': 'Training dataset not found. Model not trained.'}

        X = df.drop(columns=['Class'])
        y = df['Class']

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

        smote = SMOTE(random_state=42)
        X_train_resampled, y_train_resampled = smote.fit_resample(X_train, y_train)

        model = XGBClassifier(
            objective='binary:logistic',
            eval_metric='logloss',
            n_estimators=200,
            max_depth=6,
            learning_rate=0.1,
            random_state=42,
        )
        model.fit(X_train_resampled, y_train_resampled)

        y_pred = model.predict(X_test)
        y_prob = model.predict_proba(X_test)[:, 1]

        precision = precision_score_fn(y_test, y_pred, zero_division=0)
        recall = recall_score_fn(y_test, y_pred, zero_division=0)
        pr_auc = average_precision_score_fn(y_test, y_prob)

        os.makedirs(os.path.dirname(MLFraudService.MODEL_PATH), exist_ok=True)
        joblib.dump({'model': model, 'feature_columns': list(X.columns)}, MLFraudService.MODEL_PATH)

        return {
            'status': 'trained',
            'precision': float(precision),
            'recall': float(recall),
            'pr_auc': float(pr_auc),
            'model_path': MLFraudService.MODEL_PATH,
            'note': 'SMOTE is applied only to the training set to avoid leaking synthetic minority samples into the test set. Accuracy is a poor primary metric for severe class imbalance because fraudulent transactions are rare and the classifier can appear highly accurate while missing critical fraud cases.',
        }

    @staticmethod
    def score(features: dict[str, float]) -> float:
        try:
            import joblib
            import pandas as pd
        except Exception:
            return 0.0

        model_bundle = joblib.load(MLFraudService.MODEL_PATH) if os.path.exists(MLFraudService.MODEL_PATH) else None
        if model_bundle is None:
            return 0.0

        model = model_bundle['model']
        feature_columns = model_bundle['feature_columns']
        df = pd.DataFrame([features])
        if not set(feature_columns).issubset(df.columns):
            missing = [col for col in feature_columns if col not in df.columns]
            for col in missing:
                df[col] = 0.0
        df = df[feature_columns]
        score = model.predict_proba(df)[0, 1]
        return float(score)
