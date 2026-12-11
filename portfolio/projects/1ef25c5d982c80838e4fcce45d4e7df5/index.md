---
layout: "portfolio-entry"
title: "AWS 채용공고 분석 및 추천 모델"
permalink: "/portfolio/projects/1ef25c5d982c80838e4fcce45d4e7df5/"
excerpt: "채용공고를 수집·분석하고 Word2Vec·k-NN으로 기술 스택이 비슷한 기업과 학습 방향을 탐색하는 추천 모델을 개발했습니다."
year: "2024"
tags_text: "Crawler, NLP, Recommend System, Word2Vec, k-NN Algorithm"
role: "메소드 개발"
kind: ""
parent_url: "/portfolio/projects/personal/"
parent_title: "개인 프로젝트"
source_id: "1ef25c5d982c80838e4fcce45d4e7df5"
group_id: "personal"
category: "개인 프로젝트"
cover_image: "/assets/notion/2d0e9915e6f2625426d7.png"
featured: false
---
## 프로젝트 개요

기업별로 요구하는 기술 스택을 비교하고, 어떤 기술을 공부하면 지원할 수 있는 기업의 범위가 넓어지는지 탐색하는 채용공고 분석·추천 모델을 개발했습니다. 채용공고 데이터를 수집·통합한 뒤 Word2Vec과 k-NN을 활용해 기술 스택이 유사한 기업을 연결했습니다.

| 항목 | 내용 |
| --- | --- |
| 참여 인원 | 4명 |
| 프로젝트 기간 | 2024.02–2024.03 |

## 담당 업무

- 원티드·원티드 인사이트의 동적 크롤러 개발
- 수집 데이터 통합과 Word2Vec 학습을 위한 전처리
- Word2Vec·k-NN 기반 추천 모델 구축
- 유사 기업과 기술 스택의 관계 시각화

## 채용공고에서 기술 스택 추천까지

1. 채용공고 사이트에서 기업과 기술 스택 정보를 수집합니다.
2. 수집한 데이터를 통합하고 모델 학습에 사용할 형태로 전처리합니다.
3. Word2Vec으로 기술 스택의 관계를 학습합니다.
4. k-NN으로 유사한 기술 스택을 가진 기업을 찾습니다.
5. 기업·기술 스택의 관계를 시각화해 학습 방향과 지원할 기업을 탐색하도록 구성합니다.

## 구현 결과와 활용 목적

채용공고의 기술 요구사항을 바탕으로 유사 기업을 찾는 추천 모델과 시각화를 구현했습니다. 기업마다 다른 채용 조건을 개별적으로 읽는 데서 나아가, 현재 관심 있는 기술과 추가로 학습할 기술을 함께 살펴볼 수 있도록 구성했습니다.

시연 영상은 프로젝트 GitHub 저장소에서 확인할 수 있습니다.

## 관련 화면

![unnamed.png](/hyunskki/assets/notion/2d0e9915e6f2625426d7.png)

## 프로젝트 링크

[GitHub 저장소 · 시연 영상](https://github.com/gustjr7879/Craw_project)
