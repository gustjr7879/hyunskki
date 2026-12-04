---
layout: "portfolio-entry"
title: "이사회 사무국 agent"
permalink: "/portfolio/projects/38925c5d982c806cb23bd79a2372d929/"
excerpt: ""
year: ""
tags_text: ""
role: ""
kind: ""
parent_url: "/portfolio/projects/33625c5d982c806595c9e0ad316aba2c/"
parent_title: "신한 금융 지주 AX (M365)"
source_id: "38925c5d982c806cb23bd79a2372d929"
group_id: "shinhan"
category: "신한 금융권 AX"
cover_image: "/assets/notion/2dca26229f2b0facdb17.png"
featured: false
---
![image.png](/hyunskki/assets/notion/2dca26229f2b0facdb17.png)

**프로젝트 개요**

신한금융지주 이사회 사무국에서 각 부서에서 외부로 공시가 나가거나, 뉴스가 나가는 경우 사외이사들의 정보가 기입되어있다면 이 자료의 정합성을 검토해야함

하지만 외부로 나가는 데이터의 양이 많고, 사람이 보다 보니 놓치는 부분이 존재

따라서 이 부분을 AX하여 사람 개입 없이 자동으로 검토해주는 요청

**주요 수행 업무**

이를 위해, 사외이사 관련 각종 데이터에서 각 이사별 데이터를 추출하여 프로필을 생성하는 기능 개발

이 프로필을 기반으로 검토 요청 데이터 입력 시 이사 목록을 추출하여 내용과 생성된 프로필에 대한 정합성 검토 진행

최신 동향 조사 크롤러도 개발하여 각 이사들의 최신 동향을 발견하고 이를 조언해주는 기능 개발

이를 통해 최종적으로 이 파일에서 누구누구가 검출되었고 내용상 문제점은 이러한 것이 있다 라고 알려주는 agent

**성과 및 기여**

사용자가 이사들의 정보 정합성 검토를 위해 여러가지 파일을 뒤지는 것이 아닌, 프로필을 기반으로 LLM이 자동화하여 이사회 사무국의 업무 효율성 달성

사용자 프로필 추출 기능은 다른 부서에도 사용될 수 있어, 공통 모듈로 사용
