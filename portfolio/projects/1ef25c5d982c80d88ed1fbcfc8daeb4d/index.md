---
layout: "portfolio-entry"
title: "부동산 AI 시세 예측"
permalink: "/portfolio/projects/1ef25c5d982c80d88ed1fbcfc8daeb4d/"
excerpt: "부동산 시세를 AI로 예측하는 서비스, MLflow를 사용하여 실행, 평가 자동화"
year: "2024-2025"
tags_text: "Time Series, Time Series Imputation, 부동산"
role: "개발"
kind: ""
parent_url: "/portfolio/projects/hdc/"
parent_title: "HDC랩스 프로젝트"
source_id: "1ef25c5d982c80d88ed1fbcfc8daeb4d"
group_id: "hdc"
category: "HDC랩스 프로젝트"
cover_image: "/assets/notion/fe2a4d9c1b01be6fca80.png"
featured: false
---
![image.png](/hyunskki/assets/notion/fe2a4d9c1b01be6fca80.png)

·  Rule base기반으로 진행되던 시세예측의 단점 (부족한 단지 정보, 변동이 없는 시세)을 해결하기 위한 인공지능 부동산 시세 모델 개발

·  T-FOREST 논문에서 연구한 시계열 보간 알고리즘을 활용하여 진행

·  매주 자동으로 매매/전세 시세 산출 및 후보정 작업 진행 후 DB 업로드

·  매주 학습 데이터 기간을 조절하여 추가 모델 학습 후 기존 모델과 비교 (MLflow)후 좋은 모델 채택

·  지난 8주간의 실거래 데이터와 예측 시세를 기반으로 도시별, 금액대별, 거시 시세 별로 편향을 자동으로 분석하고 다음주 예측 시 보정해주는 어댑터 기반 MLOps 시스템 연구 및 개발

·  오피스텔 매매/전세/월세 시세 개발 진행 중

·  거래량(실거래 발생 건수, 매물 건수) 예측 모델 개발

현재 부동산 114 사이트에 나오는 시세는 인공지능 산출 시세

**관련 기사** 

[부동산R114, AI기반 부동산 시세 서비스 시작](https://biz.heraldcorp.com/article/10386688)
