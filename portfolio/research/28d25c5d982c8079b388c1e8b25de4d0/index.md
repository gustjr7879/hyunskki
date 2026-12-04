---
layout: "portfolio-entry"
title: "CHOP: Chunkwise Context-Preserving Framework for RAG on Multi Documents"
permalink: "/portfolio/research/28d25c5d982c8079b388c1e8b25de4d0/"
excerpt: "RAG,LLM"
year: "2025"
tags_text: "Large Language Models(LLMs), NLP, RAG"
role: "1저자"
kind: "WSDM 2026 제출"
parent_url: "/portfolio/research/"
parent_title: "연구·논문"
source_id: "28d25c5d982c8079b388c1e8b25de4d0"
group_id: "research"
category: "연구·논문"
cover_image: "/assets/notion/c3f00a888eeab1648c46.png"
featured: false
---
## 💡요약

**연구 소개**

·  본 연구는 RAG(Retrieval-Augmented Generation) 시스템이 여러 문서 간 유사 구간이 존재할 때 발생하는 **혼선·중복·환각(hallucination)** 문제를 해결하기 위해, **CHOP(Chunkwise Context-Preserving)** 프레임워크를 제안

·  기존 RAG가 문서를 단순히 일정 길이로 분할(chunking)하여 문맥 연속성을 파괴하는 한계를 극복하기 위해, LLM 기반 연속성 판단(Continuity Decision)과 의미 기반 메타데이터 추출(CNM-Extractor)을 결합

·  각 청크에 “Category–Noun–Model(CNM)” 메타정보를 자동으로 부여해 **문맥적 일관성 유지** 및 **임베딩 공간 충돌 감소**를 달성

·  연구 인원: 3명

·  연구 기간: 2025.03 – 2025.09

![image.png](/hyunskki/assets/notion/c3f00a888eeab1648c46.png)

**연구 결과**

·  CHOP은 연속적 청크 간 문맥 유지 및 주제 단절 감지 기능을 통해 **Top-1 Hit Rate 90.77%**, 기존 대비 **+9.5%p 개선**

·  기존 방식(Naive-500T, Cosine-Chunking) 대비 모든 Top-K 구간에서 **Hit Rate, MRR, NDCG**가 향상  특히 NDCG@10 +7.53%로 랭킹 품질 크게 개선

·  CNM prefix 부여로 **임베딩 간 의미적 충돌 감소**, 다중 문서 간 유사 내용 구간의 **retrieval confusion** 완화

·  생성 단계에서도 F1, ROUGE-L, BERTScore 등 모든 지표에서 **지속적 성능 향상** 확인 — 특히 Top-5 기준 F1 +0.0266, ROUGE-L +0.0753 상승

·  복합 문서 환경(매뉴얼·정책문·법령 등)에서도 높은 일반화 성능 확보

**내가 기여한 일**

·  **CNM-Extractor 설계 및 LLM 기반 프롬프트 개발** — Category/Noun/Model 추출 규칙 및 JSON 기반 구조 정의

·  **Continuity Decision 모듈 구현** — 청크 간 문맥 연결 여부를 판별하고, 연속 구간에는 이전 CNM을 상속하도록 로직 설계

·  **Retrieval 및 Generation 평가 실험 주도** — MRAMG-Bench 데이터셋 재구성, CHOP 성능 비교 실험 수행

·  **지표 개선 분석 및 아키텍처 시각화 작성**

·  연구 결과를 WSDM 2026 논문(CHOP: Chunkwise Context-Preserving Framework for RAG on Multi Documents)으로 정리 및 제출

**👉 파일 다운로드** 

[WSDM2026_CHOP.pdf](/hyunskki/assets/notion/974eabc474f4149c75ef.pdf)
