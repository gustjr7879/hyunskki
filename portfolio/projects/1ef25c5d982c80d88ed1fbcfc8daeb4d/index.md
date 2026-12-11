---
layout: "portfolio-entry"
title: "부동산 AI 시세 예측"
permalink: "/portfolio/projects/1ef25c5d982c80d88ed1fbcfc8daeb4d/"
excerpt: "시계열 보간을 활용한 부동산 AI 시세 모델과 주간 산출·모델 비교·편향 보정 파이프라인을 개발했습니다."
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
## 프로젝트 개요

규칙 기반 시세 산출에서 발생하던 단지 정보 부족과 시세 변화 반영의 한계를 개선하기 위해 AI 부동산 시세 모델을 개발했습니다. T-FOREST 논문에서 연구한 시계열 보간 알고리즘을 활용하고, 시세 산출과 모델 평가·선택을 주기적으로 수행하는 운영 흐름을 구성했습니다.

## 담당 업무

- 시계열 보간 알고리즘을 활용한 부동산 시세 예측 모델 개발
- 매매·전세 시세의 주간 자동 산출, 후보정 및 DB 적재 구현
- 학습 데이터 기간을 조절한 추가 학습과 MLflow 기반 모델 비교·선택 자동화
- 실거래·예측 시세의 편향을 분석하고 다음 예측에 반영하는 어댑터 기반 MLOps 연구·개발
- 실거래 발생 건수·매물 건수를 대상으로 한 거래량 예측 모델 개발

## 주간 시세 산출과 모델 개선

1. 시계열 보간 알고리즘을 활용해 시세 모델의 입력 데이터를 구성합니다.
2. 매주 학습 데이터 기간을 조절해 추가 모델을 학습합니다.
3. MLflow로 기존 모델과 새 모델을 비교하고 더 나은 모델을 선택합니다.
4. 매매·전세 시세를 산출하고 후보정한 뒤 DB에 적재합니다.
5. 지난 8주간의 실거래 데이터와 예측 시세를 비교해 도시별·금액대별·거시 시세별 편향을 분석하고 다음 주 예측을 보정합니다.

## 적용 결과와 확장 범위

개발한 AI 산출 시세를 부동산R114 서비스에 적용했습니다. 모델 개발과 함께 주간 산출·평가·보정을 연결해 시세를 지속적으로 갱신할 수 있도록 구성했습니다.

오피스텔의 매매·전세·월세 시세는 당시 개발 중인 확장 항목으로 기록했습니다.

## 관련 화면

![image.png](/hyunskki/assets/notion/fe2a4d9c1b01be6fca80.png)

## 관련 기사

[부동산R114, AI기반 부동산 시세 서비스 시작](https://biz.heraldcorp.com/article/10386688)
