---
layout: "portfolio-entry"
title: "LLM Agentic 부동산 챗봇"
permalink: "/portfolio/projects/1ef25c5d982c80499049dee7fb938bbe/"
excerpt: "SQL·VectorDB·웹 검색을 연결해 매물 추천, 시세 조회, 대출 상담을 자연어로 지원하는 부동산 Agent를 개발했습니다."
year: "2024-2025"
tags_text: "Agentic AI, Large Language Models(LLMs), RAG, Recommend System, VectorDB, 부동산"
role: "방법론 제안 및 개발"
kind: ""
parent_url: "/portfolio/projects/hdc/"
parent_title: "HDC랩스 프로젝트"
source_id: "1ef25c5d982c80499049dee7fb938bbe"
group_id: "hdc"
category: "HDC랩스 프로젝트"
cover_image: "/assets/notion/56795017a6ea606a916e.png"
featured: false
---
## 프로젝트 개요

사용자가 원하는 조건의 매물을 찾고 시세와 대출 정보를 확인할 수 있는 부동산 전문 챗봇을 개발했습니다. 사용자의 질문에 따라 SQL·VectorDB·웹 검색 도구를 활용하고, 부동산 데이터 조회부터 대출 전략 검토까지 채팅으로 이어지도록 구성했습니다.

## 담당 업무

- 서비스 기획과 모델링, Agent의 도구 사용 흐름 설계 및 개발
- SQL·VectorDB를 활용한 데이터 조회와 RAG 구성
- Naver API와 회사 DB를 활용한 아파트 이름 매칭 알고리즘 개발
- 대출 계산기를 연결한 대출 상담 기능 개발
- Chainlit·Open WebUI 기반 사용자 화면 개발

## 질문에서 부동산 정보 조회까지

1. 사용자의 질문에서 지역·가격대·매물 조건 등 조회에 필요한 내용을 파악합니다.
2. 질문에 맞는 도구를 선택해 부동산R114 데이터와 VectorDB의 관련 정보를 조회합니다.
3. 시장 흐름과 최신 정보가 필요한 경우 웹 검색을 활용합니다.
4. 대출 상담이 포함된 질문은 대출 계산기를 연결해 조건을 검토합니다.
5. 조회한 정보와 계산 결과를 바탕으로 매물·시세·대출 정보를 안내합니다.

## 구현 결과와 활용 목적

부동산R114 데이터를 바탕으로 매물과 시세를 조회하고, 웹 검색으로 시장 동향을 확인할 수 있도록 개발했습니다. DB에 직접 접근하는 작업을 줄이고 API를 통해 데이터를 가져오도록 구성해 조회 시간을 단축했습니다.

사내 배포까지 완료했으며, 지도 매핑과 지도 표시 기능은 당시 추가 개발 항목으로 기록했습니다. 여러 메뉴에서 찾아야 했던 부동산 정보와 대출 조건을 자연어 대화로 함께 확인할 수 있도록 하는 데 초점을 맞췄습니다.

## 사용 화면

금액대를 설정한 아파트 검색

![image.png](/hyunskki/assets/notion/56795017a6ea606a916e.png)

지역을 지정한 시세 조회

![image.png](/hyunskki/assets/notion/e059a712388e80b6db9d.png)

여러 조건을 조합한 매물 조회

![image.png](/hyunskki/assets/notion/4bed1aed8532c088ff4f.png)

대출 상담과 조건에 맞는 아파트 조회

![image.png](/hyunskki/assets/notion/fa2e0be76f2f8d1d8893.png)
