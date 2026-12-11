---
layout: "portfolio-entry"
title: "Insite 챗봇"
permalink: "/portfolio/projects/2d825c5d982c80babee9e68f529b153e/"
excerpt: "Insite의 화면 설명과 업무 흐름을 VLM으로 추출·저장하고, 질문에 맞는 규정·매뉴얼을 안내하는 RAG 챗봇을 개발했습니다."
year: "2025"
tags_text: "Large Language Models(LLMs), RAG, VLM, VectorDB"
role: "VLM 파이프라인 개발"
kind: ""
parent_url: "/portfolio/projects/hdc/"
parent_title: "HDC랩스 프로젝트"
source_id: "2d825c5d982c80babee9e68f529b153e"
group_id: "hdc"
category: "HDC랩스 프로젝트"
cover_image: "/assets/notion/18b5a0ce36228fff1809.png"
featured: false
---
## 프로젝트 개요

건물관리 통합 플랫폼 Insite의 규정과 매뉴얼을 사용자에게 안내하는 RAG 챗봇을 개발했습니다. 업무 프로세스별 화면 설명과 흐름을 VLM으로 추출해 VectorDB에 저장하고, 사용자의 질문을 Insite에 맞는 검색 질의로 바꿔 관련 정보를 조회하도록 구성했습니다.

## 담당 업무

- 서비스 기획과 모델링
- 프로세스별 UI 설명·업무 흐름을 추출하는 VLM 파이프라인 개발
- 추출 내용을 VectorDB에 저장하고 조회하는 RAG 구성
- 사용자 질문을 Insite 특화 질의로 재작성하는 검색 흐름 구성

## 매뉴얼에서 답변까지

1. Insite의 매뉴얼을 업무 프로세스별로 나눕니다.
2. VLM으로 각 프로세스의 UI 설명과 사용 흐름을 추출합니다.
3. 추출한 정보를 VectorDB에 저장합니다.
4. 사용자의 질문을 Insite에 맞는 질의로 재작성하고 관련 내용을 검색합니다.
5. 조회한 정보를 바탕으로 규정과 사용 방법을 설명합니다.

## 구현 결과와 고도화 방향

사용자에게 친숙한 UI 설명 매뉴얼을 검색 자료로 활용하는 구조를 설계하고 사내 배포를 완료했습니다. 당시 기록된 답변 정확도는 85%이며, 95%는 이후 고도화의 목표 수치입니다.

문서의 텍스트와 화면상 업무 흐름을 함께 검색에 활용해, 사용자가 플랫폼의 기능과 절차를 이해하도록 지원하는 데 초점을 맞췄습니다.

## 관련 화면

![image.png](/hyunskki/assets/notion/18b5a0ce36228fff1809.png)
