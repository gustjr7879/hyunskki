# 포트폴리오 콘텐츠 출처와 이전 결과

사용자가 제공한 `C:\Users\woori\Desktop\ExportBlock-431dc759-2ebe-4b25-8707-637b641a2dc4`의 Notion Markdown 내보내기를 읽어 이전했습니다. 원래 내보내기 폴더는 수정하지 않았습니다. 웹에서 원문을 읽지 못하던 제한은 로컬 내보내기 파일 제공으로 해소되었습니다.

메인 `/`은 포트폴리오와 블로그를 선택하는 화면입니다. `/portfolio/`에는 소개, 기술, 학력·교육, 경력, 대외 활동, 수상, 논문 목록을 옮겼습니다. `/about/`도 같은 소개에 연결됩니다. 원문에 있는 프로젝트 성과나 기간은 별도 추정 없이 그대로 옮겼으며, 이전 블로그의 이메일 오타 대신 내보내기에 있는 개인 주소 `20151741@kookmin.ac.kr`을 대표 연락처로 사용합니다. 회사 이메일은 원문에서 표시 주소와 mailto 링크가 서로 달라 대표 연락처로 사용하지 않았고 본문은 원문 그대로 보존합니다.

| 구분 | 이전 결과 |
| --- | --- |
| 소개 원문 | 1개 |
| 연구·논문 | 12개 |
| HDC랩스 프로젝트 | 8개 |
| 신한 금융권 AX | 8개, 부서별 하위 페이지 5개 포함 |
| 개인 프로젝트 | 5개 |
| 첨부 자료 | 79개: PNG 57, JPG 1, PDF 8, DOCX 4, DOC 1, CSV 8 |
| 빈 Notion 항목 | 4개, 원본 보존 후 공개 목록에서는 제외 |

원본 파일 117개 전체를 보존했습니다. Markdown 38개는 `docs/notion-source`에 원문으로 보관하며, 그중 내용이 있는 상세 페이지 33개는 사이트에 표시합니다. 이미지와 문서 79개는 `assets/notion`에 SHA 기반의 ASCII 파일 이름으로 복사했습니다. PDF·DOC·DOCX는 원본 다운로드 형태이며 내용을 별도로 OCR하거나 요약하지 않았습니다. 첨부 참조와 하위 페이지 링크를 새 주소로 바꾸었고, 해소하지 못한 로컬 링크는 0개입니다.

Notion 데이터베이스의 `ㅎㅎㅎ` 임시 이름은 연구·논문/HDC랩스/신한 금융권 AX/개인 프로젝트로 바꾸었습니다. 원래 CSV도 첨부 자료 페이지에서 내려받을 수 있습니다. 섹션 제목은 읽기 좋게 정리했으며, 프로젝트와 논문의 본문·이미지·첨부 자료는 유지했습니다. 논문 게재 여부 등 원문에 없는 사실은 추가하지 않았습니다.

페이지 ID, 원본 상대 경로, 모든 원본의 SHA256 및 링크 변환 내역은 `docs/notion-import-manifest.json`, 최초 이전 목록은 `_data/portfolio.json`에 기록했습니다. 현재 공개 목록은 각 Markdown 페이지의 메타데이터에서 생성하므로 관리 화면의 추가·수정·삭제가 반영됩니다. 페이지 주소에는 Notion ID 전체를 사용하여 접두사가 같은 페이지도 충돌하지 않습니다.

## 기존 소개 원문

```markdown
![Logo]({{ site.url }}/{{ site.picture }}){: .selfie}

Hyunskki in Kookmin.university DMlab

Study deep learning, specially Graph Neural Networks

This Blog for record study or research

Contact to me
E-mail : 20157141@kookmin.ac.kr
Insta : hyunskki

Thanks for visit!
```

## 다시 가져오기

```powershell
python -X utf8 scripts/import-notion.py --source 'Notion 내보내기 폴더의 절대 경로'
```

이 명령은 `portfolio/`의 생성 상세 페이지, `about/index.md`, `_data/portfolio.json`과 원본 보관 자료를 갱신합니다. `experience` 설정이 있는 소개 파일은 보존하여 홈페이지에서 수정한 소개·현재 회사·경력·로고·분류 설정을 유지합니다. 생성된 상세 페이지를 고쳐 두었다면 실행 전에 수정본을 보관하세요. 원래 블로그 `_posts`는 변경하지 않습니다. 가져온 후 미리보기 서버를 재시작합니다.
