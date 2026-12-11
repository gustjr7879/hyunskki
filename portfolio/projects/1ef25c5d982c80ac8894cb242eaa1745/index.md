---
layout: "portfolio-entry"
title: "개인화 Agent"
permalink: "/portfolio/projects/1ef25c5d982c80ac8894cb242eaa1745/"
excerpt: "업무 파일을 주기적으로 VectorDB에 저장하고, 질문과 유사한 파일·본문 위치를 찾아주는 개인화 Agent를 개발·배포했습니다."
year: "2025"
tags_text: "Agentic AI, Large Language Models(LLMs), MCP, RAG, VectorDB"
role: "방법론 제안, 개발"
kind: ""
parent_url: "/portfolio/projects/hdc/"
parent_title: "HDC랩스 프로젝트"
source_id: "1ef25c5d982c80ac8894cb242eaa1745"
group_id: "hdc"
category: "HDC랩스 프로젝트"
cover_image: "/assets/notion/7c8f0cad29f212de9651.png"
featured: false
---
## 프로젝트 개요

업무에 사용하는 파일을 자연어로 찾을 수 있는 개인화 Agent를 개발했습니다. 사용자가 지정한 폴더에 파일을 업로드하면 내용을 주기적으로 VectorDB에 저장하고, 찾는 내용을 질문했을 때 관련 파일과 해당 부분을 함께 반환하도록 구성했습니다.

## 담당 업무

- 파일 업로드 서버와 문서 수집·저장 파이프라인 설계 및 구축
- 다양한 파일의 내용을 처리하기 위한 smoldocling 모델 활용
- VectorDB 검색과 Agent 모델링·개발
- MCP 도구 서버 개발·연결 및 빌드·배포
- 별도의 개발 환경 설정 없이 사용할 수 있도록 배포 환경 구성

## 파일에서 검색 결과까지

1. 사용자가 업무에 필요한 파일을 폴더에 업로드합니다.
2. 파이프라인이 파일을 주기적으로 처리하고 내용을 VectorDB에 저장합니다.
3. 사용자가 찾는 내용을 입력하면 관련 문서 내용을 검색합니다.
4. 어떤 파일의 어느 부분이 질문과 유사한지 확인할 수 있도록 결과를 반환합니다.
5. MCP 도구 서버를 통해 파일 검색 기능을 Agent와 연결합니다.

## 구현 결과와 활용 목적

파일 업로드부터 내용 검색까지 이어지는 파이프라인과 Agent를 구현하고 내부 시연·배포를 완료했습니다. 파일 이름을 정확히 기억하지 못해도 내용으로 자료를 찾고, 개발 환경이 없는 사용자도 검색 기능을 활용할 수 있도록 구성했습니다.

## 관련 화면

![image.png](/hyunskki/assets/notion/7c8f0cad29f212de9651.png)

![image.png](/hyunskki/assets/notion/18cd5372732b47ee17bc.png)
