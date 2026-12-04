---
layout: "portfolio-entry"
title: "온프레미스 환경 기반 MLOps 파이프라인을 활용한 아파트 시세 예측 및 자동화"
permalink: "/portfolio/research/28d25c5d982c806ab85bf8853d989c4a/"
excerpt: "MLOps"
year: "2025"
tags_text: "MLOps"
role: "1저자"
kind: "한국통신학회 2025 추계"
parent_url: "/portfolio/research/"
parent_title: "연구·논문"
source_id: "28d25c5d982c806ab85bf8853d989c4a"
group_id: "research"
category: "연구·논문"
cover_image: "/assets/notion/a26a4517d8126f08a42d.png"
featured: false
---
![image.png](/hyunskki/assets/notion/a26a4517d8126f08a42d.png)

## 💡요약

**연구 소개**

·  온프레미스(On-premises) 환경에서 **아파트 시세 예측을 위한 자동화된 MLOps 파이프라인**을 설계 및 구축

·  주 단위로 수집되는 거래 데이터를 기반으로 **TimeLLM 모델**을 미세조정하며, **쿠버네티스(Kubernetes)**와 **MLflow**를 통해 데이터 처리부터 학습·배포까지 완전 자동화 구현

·  외부 클라우드 환경이 아닌 내부망 환경에서 **데이터 보안성과 연산 효율성**을 동시에 확보

·  주기적 학습 및 모델 버전 관리, 성능 모니터링, 자동 알림 체계를 포함한 **실무형 참조 아키텍처(reference architecture)** 제시

·  인원: 6명 (교신저자 포함)

·  연구 기간: 2025.07 – 2025.10

**연구 결과**

·  주간 단위로 최신 시장 데이터를 반영하는 **지속적 학습·배포 루프 구축**

·  회귀 기반 보간 및 이상치 제거를 통한 **데이터 품질 향상**, PySpark 기반 대용량 분산 전처리 적용

·  MLflow를 활용하여 **모델 버전·하이퍼파라미터·성능 지표(MAPE, MSE, RMSE)**를 체계적으로 관리

·  **TimeLLM 기반 시계열 모델**의 주간 미세조정(fine-tuning)을 통해 **예측 정확도 향상 및 시장 대응력 확보**

·  파이프라인 수행 성공/실패 시 **자동 알림 시스템**을 통해 실시간 모니터링 및 운영 안정성 강화

·  결과적으로 **온프레미스 환경에서도 클라우드 수준의 MLOps 자동화와 지속적 성능 개선** 달성

**내가 기여한 일**

·  **MLOps 파이프라인 설계**: 쿠버네티스 기반 학습·평가·배포 자동화 로직 구축

·  **TimeLLM 시계열 모델 미세조정 및 성능 비교 실험 수행**

·  **데이터 전처리 및 품질 개선 로직 구현** — 회귀 보간, 이상치 탐지·제거, PySpark 분산 처리

·  논문 실험 결과 시각화 및 아키텍처 구조 다이어그램 작성

·  본 연구를 기반으로 **내부망 부동산 예측 자동화 시스템**을 실무 적용 수준으로 고도화

**👉 파일 다운로드** 

[온프레미스 환경 기반 MLOps 파이프라인을 활용한 아파트 시세 예측 및 자동화.docx](/hyunskki/assets/notion/cf62f087bae4f1303ddf.docx)
