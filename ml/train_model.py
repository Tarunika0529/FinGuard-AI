from __future__ import annotations

import os

from app.services.ml_service import MLFraudService


if __name__ == '__main__':
    dataset_path = os.path.join(os.path.dirname(__file__), 'creditcard.csv')
    print(MLFraudService.train_and_evaluate(dataset_path))
