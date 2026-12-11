---
layout: "portfolio-entry"
title: "JOB Agent"
permalink: "/portfolio/projects/35525c5d982c81ecb5bbed31c8bef741/"
excerpt: "AI 채용공고 수집과 프로젝트 이력 분석을 연결하고, 이력서의 근거를 활용해 자기소개서 초안을 작성하는 JOB Agent를 개발했습니다."
year: "2026"
tags_text: "Data Augmentation, Large Language Models(LLMs), RAG"
role: ""
kind: ""
parent_url: "/portfolio/projects/personal/"
parent_title: "개인 프로젝트"
source_id: "35525c5d982c81ecb5bbed31c8bef741"
group_id: "personal"
category: "개인 프로젝트"
cover_image: "/assets/notion/d626e6efd7a2499a7ced.png"
featured: false
---
## 프로젝트 개요

여러 사이트에 흩어진 채용공고를 찾고 지원 서류를 준비하는 수고를 줄이기 위해 JOB Agent를 기획·개발했습니다. AI 관련 공고 수집과 프로젝트 이력 분석, 자기소개서 초안 작성을 연결하고 관심 공고와 작성 내역을 관리할 수 있도록 구성했습니다.

## 담당 업무

- 서비스 아이디어 기획과 기능 개발
- Catch·직행의 AI 채용공고 주기적 수집과 신규 공고 업데이트
- 채용공고 바로가기·관심 공고·초안 관리 UI 개발
- 사용자 API 키를 활용한 LLM 연결과 프로젝트 이력 분석 기능 개발
- 이력서 근거 추출과 자기소개서 초안 작성을 나누는 생성 흐름 구성

## 채용공고에서 지원 서류 초안까지

1. Catch와 직행에서 AI 관련 공고를 주기적으로 수집하고 새 공고를 반영합니다.
2. 사용자가 프로젝트 이력과 이력서를 입력하고 사용할 LLM을 설정합니다.
3. LLM이 입력한 프로젝트 이력을 분석하고 정리합니다.
4. 지원 기업의 자기소개서 질문과 JD(직무기술서)를 입력합니다.
5. JD에 맞는 근거를 이력서에서 먼저 추출한 뒤, 그 근거를 활용해 초안을 작성합니다.
6. 관심 공고와 작성한 초안 내역을 계정 화면에서 관리합니다.

## 구현 범위와 고도화 방향

채용공고 수집, 프로젝트 이력 분석, 자기소개서 초안 작성과 관리 기능을 개발했습니다. 근거 추출과 초안 작성을 단계별로 나눠 이력에 없는 경험을 생성하는 문제를 줄이도록 설계했습니다.

이력과 공고의 적합도 분석, 기업과 JD의 직무를 더 충실하게 반영하는 초안 작성은 당시 고도화 항목으로 기록했습니다.

## 관련 화면

시작 화면

![image.png](/hyunskki/assets/notion/d626e6efd7a2499a7ced.png)

이력서·LLM 설정·관심 공고·초안 관리

![image.png](/hyunskki/assets/notion/5d0ccead1d45aa69daf5.png)

프로젝트 이력 업로드와 분석

![image.png](/hyunskki/assets/notion/e011bba4f647cbc502be.png)

이력서 정리와 HR 분석 결과

![image.png](/hyunskki/assets/notion/aec1cf7bc74c43a91264.png)

![image.png](/hyunskki/assets/notion/8f90cb5b30be6656d884.png)

![image.png](/hyunskki/assets/notion/1d58850e4efc032483bb.png)

자기소개서 질문과 초안 작성

![image.png](/hyunskki/assets/notion/f79ee992f98c47190f49.png)

이전에 작성한 자기소개서 초안 내역

![image.png](/hyunskki/assets/notion/76ac7259725cb9d03529.png)
