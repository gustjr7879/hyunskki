---
layout: "portfolio-entry"
title: "NoDAM: Novel Data Augmentation Method for More Accurate Imputation"
permalink: "/portfolio/research/1ef25c5d982c8160af9ee1f1fcecadd3/"
excerpt: "Data Augmentation을 통한 Time-Series Imputation 성능 향상 연구"
year: "2025"
tags_text: "Data Augmentation, Feature Propagation, Graph, Time Series, Time Series Imputation"
role: "1저자"
kind: "2025 정보통신학회 발표"
parent_url: "/portfolio/research/"
parent_title: "연구·논문"
source_id: "1ef25c5d982c8160af9ee1f1fcecadd3"
group_id: "research"
category: "연구·논문"
cover_image: "/assets/notion/11042ccf8c2fefd95db8.png"
featured: false
---
## 💡요약

**연구 소개**

·  Time-Series Imputation모델의 성능을 향상시키기 위해서 데이터 증강을 사용

·  효과적으로 증대시키기 위해 존재하는 값들가지고 1차 사전 imputation을 진행 후 (sample, step, feature)로 구성된 시계열 데이터에서 step을 기반으로 유사도 계산후 유사한 데이터끼리 연결하여 그래프 생성

·  생성된 그래프에서 Feature Propagation 알고리즘을 통해 사전 보간 후 이를 증강 데이터로 사용한 후 학습 진행

![스크린샷 2025-01-07 14-45-40.png](/hyunskki/assets/notion/11042ccf8c2fefd95db8.png)

**내가 기여한 일**

·  메소드 개발, 실험, 논문작성

**연구 결과**

·  SOTA imputation 모델인 SAITS에 증강후 학습 시 모든 결측 비율과 실험을 진행한 모든 데이터셋에서 유의미한 imputation 성능 향상

·  k-NN 대치를 통한 증강기법 대비 유의미한 성능 향상

![스크린샷 2025-01-07 14-46-04.png](/hyunskki/assets/notion/55eea8c3468f3b6e51da.png)

**👉   파일 다운로드**

[nodam_최종본.pdf](/hyunskki/assets/notion/ded5885482e3de892d98.pdf)
