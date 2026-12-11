---
layout: "portfolio-entry"
title: "RAG 성능 개선을 위한 Parser 자동 추천 시스템"
permalink: "/portfolio/projects/35125c5d982c807b9fd0c11ddb42e458/"
excerpt: "문서의 텍스트·표·이미지 특성을 진단해 파싱 방법을 추천하고, 실제 추출 결과를 비교하는 RAG 문서 처리 도구를 개발했습니다."
year: "2026"
tags_text: "Data Augmentation, Large Language Models(LLMs), RAG, VLM"
role: ""
kind: ""
parent_url: "/portfolio/projects/personal/"
parent_title: "개인 프로젝트"
source_id: "35125c5d982c807b9fd0c11ddb42e458"
group_id: "personal"
category: "개인 프로젝트"
cover_image: "/assets/notion/dbff390ad1c1f469485c.png"
featured: false
---
## 프로젝트 개요

RAG에 사용할 문서를 처리할 때 적절한 파서를 고르는 시간을 줄이기 위해 자동 추천·진단 파이프라인을 개발했습니다. 사용자가 파일을 업로드하면 문서의 특성을 살펴보고 파싱 방법을 안내하며, 실제 추출 결과를 비교할 수 있는 화면을 구현했습니다.

## 담당 업무

- 문서 진단과 파서 추천을 연결하는 아이디어 기획 및 개발
- 기본 텍스트 추출과 VLM·LLM 보정 방법을 비교하는 흐름 구성
- 사용자의 API 키로 본인이 사용하는 LLM을 연결하는 기능 개발
- 파일 업로드·문서 특성 분석·파싱 결과 비교 UI 구현
- 사내 부서 배포

## 파일 업로드에서 파싱 방법 선택까지

1. 사용자가 분석할 문서를 업로드합니다.
2. 텍스트와 이미지 비율 등 문서의 특성을 확인합니다.
3. 기본 텍스트 추출 방법과, 텍스트 추출에 VLM·LLM 보정을 결합하는 방법을 안내합니다.
4. 표와 그림이 많은 문서처럼 시각 정보가 필요한 경우 VLM 활용 방법을 추천합니다.
5. 기본 추출 결과와 보정한 결과를 화면에서 비교해 사용할 방법을 선택하도록 지원합니다.

## 구현 결과와 고도화 방향

문서 진단·파싱 방법 추천과 결과 비교 기능을 구현해 사내 부서에 배포했습니다. 사용자가 자신의 LLM을 연결해 다루는 파일에 맞는 처리 방법을 살펴볼 수 있도록 구성했습니다.

선택한 방법으로 여러 파일을 파싱해 다음 단계로 전달하는 기능은 당시 고도화 항목이었습니다. 사용자가 자주 쓰는 파싱 방법을 기억해 개인별 데이터에 맞게 추천하는 기능도 개발 예정 항목으로 기록했습니다.

## 관련 화면

시작 화면

![image.png](/hyunskki/assets/notion/dbff390ad1c1f469485c.png)

계정·프로필 화면

![image.png](/hyunskki/assets/notion/2edcd1f3e8293c7e6166.png)

파일 업로드와 분석

![image.png](/hyunskki/assets/notion/abb59d291a0fcbe2508a.png)

문서의 텍스트·이미지 비율과 파싱 방법 확인

![image.png](/hyunskki/assets/notion/582870e36abcb0561acb.png)

기본 텍스트 추출 결과와 비교

![image.png](/hyunskki/assets/notion/42ae0eb29203f5c9136e.png)

파일 설명을 바탕으로 파싱 방법 추천

![image.png](/hyunskki/assets/notion/311ff0d47d9d95fc7206.png)

사용자 LLM 연결

![image.png](/hyunskki/assets/notion/49f673038580c76ebb0c.png)
