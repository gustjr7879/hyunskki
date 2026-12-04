---
layout: "portfolio-entry"
title: "부동산 가격 정밀 예측을 위한 후처리 어댑터 연구"
permalink: "/portfolio/research/28d25c5d982c80a3870fc81fa3b077fd/"
excerpt: "Data Science"
year: "2025"
tags_text: "Time Series"
role: "1저자"
kind: "한국통신학회 2025 추계"
parent_url: "/portfolio/research/"
parent_title: "연구·논문"
source_id: "28d25c5d982c80a3870fc81fa3b077fd"
group_id: "research"
category: "연구·논문"
cover_image: "/assets/notion/4b9e93c9e95e54f79009.png"
featured: false
---
![image.png](/hyunskki/assets/notion/4b9e93c9e95e54f79009.png)

## 💡요약

**연구 소개**

·  부동산 시세 예측 모델의 한계를 보완하기 위해 **후처리 어댑터(Post-processing Adapter)** 기법을 제안

·  도시별·가격대별·전역(global) 어댑터를 설계하여, 시장의 지역적 수요 차이·가격대별 편향·거시경제 변화 등을 반영

·  각 어댑터는 최근 8주간 실거래 데이터를 기반으로 독립적으로 보정값을 산출하고, 최적 조합을 선택하여 예측값을 동적으로 보정

·  실험 데이터: 2024년 한국부동산원 실거래가

·  인원: 6명 (교신저자 포함)

·  연구 기간: 2025.09 – 2025.10

**연구 결과**

·  기존 사전학습 모델 대비 **MAE 최대 5.21%**, **MSE 최대 9.01%** 개선

·  전역 어댑터는 금리·정책 등 거시적 변화에 따른 스케일 불일치(scale mismatch)를 보정

·  가격대 어댑터는 분위별 편향을 줄여 구간별 예측 오차를 감소

·  도시 어댑터는 지역별 수요-공급 차이에 따른 예측 왜곡을 보완

·  결과적으로 모델의 **정밀도와 시장 반응 속도 모두 향상**

**내가 기여한 일**

·  **도시별·가격대별 어댑터 설계 및 구현**, 보정 계수 산출 로직 개발

·  실험 데이터 전처리, Huber 회귀 기반 보정식 적용 코드 작성

·  실거래 데이터 실험 수행 및 성능 개선 검증

·  논문 주요 섹션(방법론·실험결과) 작성 및 전체 편집 참여

·  사내 AI 리서치 팀의 **후처리-기반 예측 보정 모듈** 개발로 이어짐

**👉 파일 다운로드** 

[어댑터_연구_최종.docx](/hyunskki/assets/notion/59a1fbe46d01ec74c2c0.docx)
