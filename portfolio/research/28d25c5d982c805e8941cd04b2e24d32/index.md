---
layout: "portfolio-entry"
title: "LLM을 활용한 STT 문맥 기반 할루시네이션 감소 연구"
permalink: "/portfolio/research/28d25c5d982c805e8941cd04b2e24d32/"
excerpt: "LLM"
year: "2025"
tags_text: "Large Language Models(LLMs), NLP"
role: "1저자"
kind: "한국통신학회 2025 추계"
parent_url: "/portfolio/research/"
parent_title: "연구·논문"
source_id: "28d25c5d982c805e8941cd04b2e24d32"
group_id: "research"
category: "연구·논문"
cover_image: "/assets/notion/dd0abcafb5f0f72b8691.png"
featured: false
---
![image.png](/hyunskki/assets/notion/dd0abcafb5f0f72b8691.png)

## 💡요약

연구 소개

·  Whisper 기반 음성 인식(STT) 시스템에서 발생하는 할루시네이션(hallucination) 문제를 완화하기 위해 LLM 기반 문맥 교정 프레임워크를 제안

·  단순 확률 기반 오류 검출을 넘어서, 앞뒤 발화 문맥을 LLM이 분석해 문맥적으로 부적절한 단어나 문장을 탐지

·  반복적으로 나타나는 오류 표현을 오류 패턴 DB에 기록하고, 이후 실시간 교정에 활용하여 지속적인 성능 개선 구조를 구현

·  실제 산업 현장(기업 회의 데이터)에서 수집된 STT 결과를 활용해 실험 수행

·  인원: 6명 (교신저자 포함)

·  연구 기간: 2025.07 – 2025.10

연구 결과

·  Whisper large-v3-turbo 기반 STT 시스템에 적용 시, 할루시네이션 발생률 약 34.5% 감소

·  Gemma 2-9B 모델 탐지율 34.26%, Qwen2.5-7B 모델 탐지율 43.48%, 평균 정확도(Precision) 67.91% 달성

·  전문가가 판단한 오류 중 LLM이 탐지한 비율(Recall) 38.87%로, LLM이 실제 오류와 높은 상관성을 보임

·  오류 패턴 DB를 통한 후속 회의 교정 적용 시, 추가로 약 2%p 이상 추가 감소 효과 확인

·  다양한 회의 주제에도 적용 가능한 범용 프롬프트 기법으로 일반화 성능 확보

내가 기여한 일

·  Whisper STT 결과 전처리 및 문맥 단위 블록화 로직 구현

·  LLM 기반 문맥 탐지 모듈 개발 및 탐지 정확도(Precision/Recall) 평가 실험 설계

·  오류 패턴 DB 구축 및 반복 오류 자동 교정 파이프라인 구현

·  실제 회의 데이터셋 구축 및 Whisper–LLM–Expert 교정본 비교 평가 수행

·  논문 결과 분석 및 시각화(탐지율/정확도 표, 할루시네이션 감소 그래프) 작성

·  본 연구를 기반으로 실시간 음성 회의록 교정 시스템 프로토타입 개발 추진

**👉 파일 다운로드** 

[LLM을 활용한 STT 문맥 기반 할루시네이션 감소 연구.doc](/hyunskki/assets/notion/8f01c20bf9cb17fa6162.doc)
