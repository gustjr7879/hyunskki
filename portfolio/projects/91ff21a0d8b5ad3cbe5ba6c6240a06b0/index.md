---
layout: "portfolio-entry"
title: "증권업 데이터 마트 · AI Analyst"
permalink: "/portfolio/projects/91ff21a0d8b5ad3cbe5ba6c6240a06b0/"
group_id: "woori"
parent_url: "/portfolio/projects/woori/"
excerpt: "Dagster 기반 데이터 파이프라인과 Cube semantic layer를 구축하고, MCP와 AI Analyst로 데이터 탐색·분석을 지원했습니다."
year: ""
role: "개발"
kind: "사내 프로젝트"
tags_text: "Dagster, Cube, Semantic Layer, MCP, LLM, AI Analyst"
cover_image: "/assets/uploads/1796975860355-3c8693e1-bd23-4f5e-bbe7-592334da8365.png"
featured: false
category: "우리투자증권"
last_modified_at: "2026-12-11T07:57:48.451Z"
---

![스크린샷 2026-12-11 165715.png](/hyunskki/assets/uploads/1796975860355-3c8693e1-bd23-4f5e-bbe7-592334da8365.png)

## 프로젝트 개요

증권업 데이터를 수집·적재·정제해 데이터 마트를 만드는 파이프라인을 구축했습니다. 데이터 마트 위에 semantic layer를 연결하고, Agent가 데이터를 조회할 수 있도록 MCP로 제공했습니다. 이를 바탕으로 데이터 탐색과 분석을 지원하는 AI Analyst를 개발해 내부에 제공했습니다.

## 담당 업무

- Dagster 기반의 데이터 수집·적재·정제·데이터 마트 구성 파이프라인 구축
- Cube를 통한 데이터 마트의 semantic layer 구성
- Agent가 데이터를 조회할 수 있도록 MCP 인터페이스 제공
- LLM을 활용한 AI Analyst 개발 및 내부 제공

## 데이터에서 분석까지

1. 원천 데이터를 수집하고 적재합니다.
2. 적재한 데이터를 정제해 분석에 활용할 데이터 마트를 구성합니다.
3. Cube의 semantic layer로 Agent가 조회할 수 있는 데이터의 의미와 구조를 연결합니다.
4. MCP를 통해 Agent가 데이터 마트에 접근하고 필요한 데이터를 조회합니다.
5. AI Analyst가 현재 조회 가능한 데이터, 데이터들을 엮어 탐색할 수 있는 범위, 실제 조회 결과를 안내합니다.

## AI Analyst가 제공하는 경험

사용자가 데이터 마트의 구조를 먼저 파악하지 않아도, 어떤 데이터를 조회할 수 있는지와 그 데이터를 조합하면 어떤 질문까지 살펴볼 수 있는지를 확인하도록 구성했습니다. 조회 가능 범위를 설명하는 데서 그치지 않고 실제 어떤 정보가 나오는지까지 보여주는 분석 경험을 제공했습니다.

## 활용 목적

데이터 파이프라인과 Agent의 조회 경로를 연결하고, 내부 사용자가 데이터 마트의 활용 가능성을 쉽게 탐색할 수 있는 기반을 마련했습니다.
