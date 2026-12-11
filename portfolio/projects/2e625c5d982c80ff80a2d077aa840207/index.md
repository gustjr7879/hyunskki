---
layout: "portfolio-entry"
title: "HDC AX"
permalink: "/portfolio/projects/2e625c5d982c80ff80a2d077aa840207/"
excerpt: "업무 메일 분류와 GraphDB 기반 이력 연결을 개발하며, 관련 파일 검색·회신 초안으로 확장하는 사내 AX Agent를 설계했습니다."
year: "2026"
tags_text: "Large Language Models(LLMs), MCP, RAG, VectorDB"
role: "기획 / 개발"
kind: ""
parent_url: "/portfolio/projects/hdc/"
parent_title: "HDC랩스 프로젝트"
source_id: "2e625c5d982c80ff80a2d077aa840207"
group_id: "hdc"
category: "HDC랩스 프로젝트"
cover_image: "/assets/notion/613c05e3886b004d7a57.png"
featured: false
---
## 프로젝트 개요

업무 메일에서 대응이 필요한 내용을 찾고, 관련 이력과 파일을 활용해 회신 초안 작성을 지원하는 사내 AX Agent를 기획하고 개발을 진행했습니다. 메일 분류와 업무 이력 연결을 개발하며, 개인화 Agent의 파일 검색과 연계하는 구조를 설계했습니다.

## 담당 업무

- 서비스 기획과 Agentic AI 구조 설계·개발
- 업무 관련 여부와 회신 필요 여부를 판단하는 메일 분류 개발
- 핵심 키워드와 송수신자를 기준으로 메일을 묶는 GraphDB 개발
- 메일 이력과 관련 파일을 조회하는 RAG 파이프라인 개발
- 개인화 Agent와 통합하는 흐름 설계 및 연계 개발

## 설계한 업무 흐름

1. 수신 메일이 업무와 관련 있는지 1차로 분류합니다.
2. 업무 메일 중 회신이 필요한 항목을 2차로 분류해 사용자에게 알립니다.
3. 핵심 키워드와 송수신자를 기준으로 같은 업무의 메일을 연결합니다.
4. GraphDB에 연결한 메일 이력과 개인화 Agent가 찾은 관련 파일을 조회합니다.
5. 조회한 맥락을 활용해 회신 초안을 작성하는 통합 Agent로 확장합니다.

## 당시 구현 범위와 활용 목적

당시에는 메일 분류와 GraphDB 개발을 진행했으며, 개인화 Agent 연동과 통합 Agentic AI도 개발 중인 단계였습니다.

메일이 어떤 업무의 연장선에 있는지 파악하고 관련 자료를 다시 찾는 과정을 줄여, 회신 준비에 필요한 맥락을 한 흐름에서 제공하는 것을 목표로 했습니다.

## 관련 화면

![image.png](/hyunskki/assets/notion/613c05e3886b004d7a57.png)
