# FAA Wildlife Strike Damage Modeling

조류 등 야생동물 충돌 보고 4만여 건에서 **항공기 손상 가능성이 높은 사고를 먼저 가려내는** 분류 모델과, 그 결과를 살펴보는 Vue 대시보드입니다.

![Python](https://img.shields.io/badge/Python-scikit--learn-3776AB?logo=python&logoColor=white)
![Vue](https://img.shields.io/badge/Vue_3-TypeScript-4FC08D?logo=vuedotjs&logoColor=white)
[![Demo](https://img.shields.io/badge/demo-GitHub_Pages-222?logo=github)](https://mgsong009.github.io/faa-wildlife-strike-damage/)

**[대시보드 바로 보기](https://mgsong009.github.io/faa-wildlife-strike-damage/)**

![Analytics overview](docs/screenshots/00_analytics_overview.png)

> 팀 캡스톤 프로젝트이며, 데이터 파이프라인·모델링·대시보드 등 시스템 전반을 제가 설계하고 구현했습니다.

## 문제

FAA 야생동물 충돌 보고(2020–2026, 42,915건) 중 실제로 항공기가 손상된 사고는 **약 7%** 입니다. 손상 사례를 놓치는 비용이 크기 때문에, 정확도보다 **손상 사고를 얼마나 잡아내는지(Recall, F1)** 를 기준으로 모델을 평가했습니다.
충돌 *발생*을 예측하는 모델이 아니라, 이미 보고된 충돌에서 *손상 여부*를 선별하는 모델입니다.

## 방법

- **데이터 누수 차단**: 사고 이후에야 기록되는 변수(`DAMAGE_LEVEL`, `STR_*`, `ING_*` 등 19개)를 자동으로 찾아 제외하고, 사고 시점에 알 수 있는 15개 변수(비행 단계, 고도, 동물 크기·종, 기체 질량 등)만 사용
- **분할**: train/test 8:2 층화 분할, train 안에서 다시 fit/validation 분할. test는 최종 평가에만 사용
- **모델 비교**: Logistic Regression, Decision Tree, Random Forest (클래스 불균형은 `class_weight="balanced"`로 보정)
- **임계값 선택**: validation 데이터에서 "Precision 40% 이상 중 Recall 최대" 기준으로 결정

## 결과

최종 모델은 **Decision Tree (threshold 0.85)** 입니다. 테스트 세트 기준:

| 모델 | Threshold | Precision | Recall | F1 | ROC-AUC | PR-AUC |
|---|---|---|---|---|---|---|
| Logistic Regression | 0.50 | 0.248 | 0.742 | 0.372 | 0.857 | 0.414 |
| Random Forest | 0.50 | 0.263 | 0.709 | 0.384 | 0.861 | 0.418 |
| Decision Tree | 0.50 | 0.263 | 0.703 | 0.383 | 0.830 | 0.389 |
| **Decision Tree (최종)** | **0.85** | **0.462** | **0.381** | **0.418** | 0.830 | 0.389 |

- 손상 여부를 가장 크게 가르는 요인은 **야생동물 크기**(중요도 0.64)와 **기체 질량**(0.12), 그다음이 종·거리·비행 단계였습니다.
- 위험 요인별 손상률 표는 [`modeling/06_tables`](modeling/06_tables), 그래프는 [`modeling/05_figures`](modeling/05_figures), 모델 선정 근거와 한계는 [`modeling/07_reports`](modeling/07_reports)에 있습니다.

| ROC curve | Feature importance |
|---|---|
| ![ROC](modeling/05_figures/04_roc_curve.png) | ![Importance](modeling/05_figures/07_feature_importance_top20.png) |

## 대시보드

모델 결과 CSV를 읽어 보여주는 Vue 3 + TypeScript 화면 5개입니다. 전체 현황, 조건별 손상 위험 평가, 비행 단계 탐색, 위험 요인 매트릭스, 공항 운영자 검토 콘솔로 구성됩니다. `main`에 push하면 GitHub Actions가 빌드해 GitHub Pages로 배포합니다.

| Damage assessment | Risk factor intelligence |
|---|---|
| ![](docs/screenshots/01_damage_assessment.png) | ![](docs/screenshots/03_risk_factor_intelligence.png) |

## 한계

- 사고가 보고된 경우만 담긴 데이터라 전체 운항 대비 위험도는 알 수 없습니다.
- 임계값은 train의 일부(fit, 64%)로 학습한 모델에서 고른 뒤, train 전체(80%)로 다시 학습한 최종 모델에 그대로 적용했습니다. 그래서 확률 분포가 조금 달라질 수 있습니다.
- 위험 요인별 손상률 표는 test를 포함한 전체 데이터로 계산한 탐색용 통계이며, 모델 평가에는 쓰지 않았습니다.

## 구조

```
modeling/     전처리·학습·평가 파이프라인 (src/, tests/, 결과 지표·그래프·표·보고서)
dashboard/    Vue 대시보드 (public/data에 모델 결과 CSV)
docs/         대시보드 스크린샷
```

## 실행

원본 데이터(`faa_wildlife_strikes.xlsx`)와 학습된 모델(`.pkl`)은 용량 때문에 [Releases](https://github.com/mgsong009/faa-wildlife-strike-damage/releases)에 올려 두었습니다. 데이터를 `modeling/01_data/`에 넣고 실행합니다.

```bash
pip install -r modeling/requirements.txt
python modeling/run_main_pipeline.py        # 테스트: cd modeling && pytest
cd dashboard && npm install && npm run dev  # 대시보드
```
