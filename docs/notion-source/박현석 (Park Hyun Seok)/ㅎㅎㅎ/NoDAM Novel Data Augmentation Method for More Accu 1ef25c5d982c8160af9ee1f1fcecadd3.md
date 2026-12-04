# NoDAM: Novel Data Augmentation Method for More Accurate Imputation

일자: 2025
요약: Data Augmentation을 통한 Time-Series Imputation 성능 향상 연구
태그: Data Augmentation, Feature Propagation, Graph, Time Series, Time Series Imputation
역할: 1저자
종류: 2025 정보통신학회 발표

## 💡요약

**연구 소개**

·  Time-Series Imputation모델의 성능을 향상시키기 위해서 데이터 증강을 사용

·  효과적으로 증대시키기 위해 존재하는 값들가지고 1차 사전 imputation을 진행 후 (sample, step, feature)로 구성된 시계열 데이터에서 step을 기반으로 유사도 계산후 유사한 데이터끼리 연결하여 그래프 생성

·  생성된 그래프에서 Feature Propagation 알고리즘을 통해 사전 보간 후 이를 증강 데이터로 사용한 후 학습 진행

![스크린샷 2025-01-07 14-45-40.png](NoDAM%20Novel%20Data%20Augmentation%20Method%20for%20More%20Accu/%25EC%258A%25A4%25ED%2581%25AC%25EB%25A6%25B0%25EC%2583%25B7_2025-01-07_14-45-40.png)

**내가 기여한 일**

·  메소드 개발, 실험, 논문작성

**연구 결과**

·  SOTA imputation 모델인 SAITS에 증강후 학습 시 모든 결측 비율과 실험을 진행한 모든 데이터셋에서 유의미한 imputation 성능 향상

·  k-NN 대치를 통한 증강기법 대비 유의미한 성능 향상

![스크린샷 2025-01-07 14-46-04.png](NoDAM%20Novel%20Data%20Augmentation%20Method%20for%20More%20Accu/%25EC%258A%25A4%25ED%2581%25AC%25EB%25A6%25B0%25EC%2583%25B7_2025-01-07_14-46-04.png)

**👉   파일 다운로드**

[nodam_최종본.pdf](NoDAM%20Novel%20Data%20Augmentation%20Method%20for%20More%20Accu/nodam_%E1%84%8E%E1%85%AC%E1%84%8C%E1%85%A9%E1%86%BC%E1%84%87%E1%85%A9%E1%86%AB.pdf)