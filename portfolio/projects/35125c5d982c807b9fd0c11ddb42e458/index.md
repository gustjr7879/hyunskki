---
layout: "portfolio-entry"
title: "RAG 성능 개선을 위한 Parser 자동 추천 시스템"
permalink: "/portfolio/projects/35125c5d982c807b9fd0c11ddb42e458/"
excerpt: "RAG 성능 개선을 위한 Parser 자동 추천 시스템"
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
![image.png](/hyunskki/assets/notion/dbff390ad1c1f469485c.png)

**프로젝트 개요**

·  RAG 실행 시 Parser를 선택하는 과정에서 발생하는 시간을 줄이기 위한 Parser 자동 추천 / 진단 파이프라인 설계

·  사용자가 파일을 입력 시 기본적으로 사용되는 Parser + 경험상 가장 잘되는 Parser 추천 가능

·  경험상 가장 잘되는 Parser는 text추출 + VLM + LLM을 결합한 보정 방법

·  api키를 입력해서 본인이 사용하는 LLM으로 적절한 파싱 방법을 안내 받을 수 있음 (ex : 이 파일은 표가 상당히 많고, 일부 그림이 있어 → 표와 그림을 인지하는 VLM 방법 안내)

·  실제 파싱 결과를 볼 수 있는 UI 등 구현

**내가 기여한 일**

·  아이디어 기획 및 개발 진행

·  사내 부서 배포 완료

**결과**

·  시스템 고도화 진행중 (파싱 방법 선택 후 실제 파일들을 올리면 파싱 후 넘겨주는 방식)

시작 화면

![image.png](/hyunskki/assets/notion/dbff390ad1c1f469485c.png)

내 프로필 (계정)

사용자가 자주하는 파싱방법을 기억해놓아서 다루는 데이터 기반으로 추천할 수 있게 개발 예정

![image.png](/hyunskki/assets/notion/2edcd1f3e8293c7e6166.png)

파일 업로드해서 분석할 수 있는 기능

![image.png](/hyunskki/assets/notion/abb59d291a0fcbe2508a.png)

파일 업로드 결과 분석 (텍스트 비율, 이미지 비율, 파싱방법 선택)

![image.png](/hyunskki/assets/notion/582870e36abcb0561acb.png)

기본 텍스트 추출 대비 파싱 결과 비교 화면

![image.png](/hyunskki/assets/notion/42ae0eb29203f5c9136e.png)

파일 설명 후 파싱방법 추천 받은 예시

![image.png](/hyunskki/assets/notion/311ff0d47d9d95fc7206.png)

LLM 연결 화면

![image.png](/hyunskki/assets/notion/49f673038580c76ebb0c.png)
