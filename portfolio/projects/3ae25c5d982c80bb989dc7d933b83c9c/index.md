---
layout: "portfolio-entry"
title: "신한 금융 지주 Redteam Agent"
permalink: "/portfolio/projects/3ae25c5d982c80bb989dc7d933b83c9c/"
excerpt: "경영진용 Redteam·경영포럼 Agent를 개발하고, RAG 개선과 vLLM 서빙으로 내부망 sLLM 환경에 이전했습니다."
year: "2026"
tags_text: ""
role: ""
kind: ""
parent_url: "/portfolio/projects/shinhan/"
parent_title: "신한 금융권 AX"
source_id: "3ae25c5d982c80bb989dc7d933b83c9c"
group_id: "shinhan"
category: "신한 금융권 AX"
cover_image: "/assets/notion/eaa3a041f56594e8897d.png"
featured: false
---
## 프로젝트 개요

신한금융지주 경영진의 의사결정을 지원하는 Redteam Agent와 경영포럼 Agent를 개발했습니다. 그룹사 내부 자료를 활용해 경영회의에서 제안된 의견을 검토하고, 반박할 지점과 부족한 부분을 제시하도록 구성했습니다.

외부망에서 사용하던 Agent를 내부망의 sLLM·임베딩 모델 환경으로 이전하면서 RAG 파이프라인과 서빙 구조를 개선했습니다.

## 담당 업무

- OpenClaw 기반 Agent의 도구·스킬과 파일 업로드 기능 개발
- 내부 자료를 활용하는 RAG 파이프라인 개발·개선
- vLLM 기반 모델 서빙과 Agent 연결
- 도구 호출·응답 형식을 맞추는 프록시 서버 개발 및 서빙
- 프롬프트 엔지니어링과 평가·도구 테스트 자동화

## 내부 자료에서 경영 검토 의견까지

1. 검토에 필요한 그룹사 내부 자료를 업로드합니다.
2. RAG 파이프라인으로 질문과 관련된 자료를 조회합니다.
3. Redteam·경영포럼 Agent가 자료를 바탕으로 조언과 반박, 보완할 내용을 생성합니다.
4. 내부망 sLLM과 임베딩 모델을 연결해 같은 업무를 수행하도록 서빙합니다.
5. 프롬프트와 검색 흐름을 조정하고 자동 평가로 응답 품질을 확인합니다.

## 구현 결과와 활용 목적

내부망 서빙을 완료했으며, 당시 기록 기준으로 sLLM 기반 응답 정확도를 15% 향상했습니다. 외부망에서 내부망으로 이전할 때 성능 저하를 줄이기 위해 검색 파이프라인과 모델·도구 연결 구조를 함께 개선했습니다.

경영회의에서 내부 자료에 근거한 다양한 검토 관점을 제공하고, 회의 안건의 부족한 부분을 살펴볼 수 있도록 지원했습니다.

## 관련 화면

![image.png](/hyunskki/assets/notion/eaa3a041f56594e8897d.png)

## 관련 기사

[관련 기사 보기](https://www.fnnews.com/news/202607051814175148)
