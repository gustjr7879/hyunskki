---
layout: "portfolio-entry"
title: "산업용 회전체 예지보전을 위한 VAE기반 이상 탐지 및 분류 모델"
permalink: "/portfolio/research/28d25c5d982c804b8efce44e4b239398/"
excerpt: "Data Science, 예지보전"
year: "2025"
tags_text: "AutoEncoder (AE), PDM, Time Series"
role: "1저자"
kind: "한국통신학회 2025 추계"
parent_url: "/portfolio/research/"
parent_title: "연구·논문"
source_id: "28d25c5d982c804b8efce44e4b239398"
group_id: "research"
category: "연구·논문"
cover_image: "/assets/notion/a4a2e6c6b22014decf51.png"
featured: false
---
![image.png](/hyunskki/assets/notion/a4a2e6c6b22014decf51.png)

## 💡요약

**연구 소개**

·  산업용 회전체(모터·베어링 등)의 **예지보전(Predictive Maintenance)**을 위해 **VAE(Variational AutoEncoder)** 기반의 **이상 탐지 및 고장 유형 분류 모델**을 제안

·  기존 연구가 정상/비정상 이진 분류에 머무른 한계를 넘어, **이상 탐지와 고장 원인 분류를 하나의 결합 구조로 통합**

·  잠재공간(latent space)을 활용하여 고장 유형(예: 베어링 이상, 정렬 불량 등)을 세분화하고, 클래스 불균형 문제는 **SMOTE** 기법으로 해결

·  데이터셋: CWRU 및 Lab-scale 진동 데이터셋 통합, 실제 HDC 아이파크몰 설비 데이터로 추가 검증

·  인원: 7명 (교신저자 포함)

·  연구 기간: 2025.08 – 2025.10

**연구 결과**

·  공개 진동 데이터셋 기반 실험에서 **정상/비정상 탐지 F1-score 0.9628**, **세부분류 F1-score 0.9154**로, 기존 MLP·Random Forest·GBM 대비 모두 우수한 성능 달성

·  실제 현장(아이파크몰) 설비 데이터 테스트에서도 **이상 탐지율 84.7%**, 기존 모델 대비 최대 **+12.2%p** 향상

·  VAE 기반 잠재 표현이 재구성과 분류 두 역할을 동시에 수행해 **이상 탐지와 원인 식별의 일관성 확보**

·  실제 현장 적용 가능성을 검증함으로써 **실시간 예지보전 시스템의 기반 기술로 활용 가능성 입증**

**내가 기여한 일**

·  **VAE 기반 이상 탐지 구조 설계 및 구현**, 잠재 벡터 기반 **다중 분류기 설계 및 통합 손실 함수(L_total)** 개발

·  데이터 전처리 및 SMOTE 적용, 실험 파이프라인 구축 및 F1-score 성능 비교 수행

·  실제 현장 설비 데이터 실험 설계 및 결과 분석 수행

·  논문 주요 섹션(모델 구조·실험 결과) 작성 및 시각화(표, 그래프) 정리

·  본 연구를 기반으로 **현장 적용형 예지보전 AI 모듈** 프로토타입 개발 및 실증 테스트 추진

**👉 파일 다운로드** 

[예지보전_연구_2 (1).docx](/hyunskki/assets/notion/442dab623b2d8c40562e.docx)
