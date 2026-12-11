# Hyunskki

박현석의 AI 개발·연구 포트폴리오와 기술·금융 블로그입니다. Jekyll과 GitHub Pages를 사용하며 첫 화면에서 포트폴리오와 블로그를 선택합니다.

## 구성

| 공간 | 주소 | 내용 |
| --- | --- | --- |
| 첫 화면 | `/hyunskki/` | 포트폴리오·블로그 선택 |
| 포트폴리오 | `/hyunskki/portfolio/` | 소개, 연락처, 경력, 기술, 학력·활동, 프로젝트·연구 |
| 블로그 | `/hyunskki/blog/` | Markdown 게시글, 검색과 주제별 필터 |
| 관리 | `/hyunskki/admin/` | 게시글·포트폴리오 작성, 수정, 삭제 |

포트폴리오는 우리투자증권, 신한 금융권 AX, HDC LABS, 개인 프로젝트, 연구·논문으로 나뉩니다. 분류 안에서 작은 항목 목록과 검색으로 탐색하고, 프로젝트를 선택하면 상세 내용과 하위 항목을 볼 수 있습니다. Notion에서 이전한 상세 페이지 33개에 우리투자증권의 데이터 마트·AI Analyst, 온톨로지, 조직·업무지식지도 Agent, 리서치 Agent 4건을 추가했습니다. 이전 원본 파일 117개는 별도로 보존합니다.

블로그에는 기존 글을 유지하면서 새 글을 추가합니다. [증권사 업무 한눈에 보기](_posts/2026-12-04-securities-business-at-a-glance.md)는 설명용 조직도, IPO·ELS 연결도와 공식 자료 링크를 포함합니다.

## 홈페이지에서 편집하기

관리 화면은 **`gustjr7879` 계정의 GitHub 토큰**으로 로그인합니다. 해당 `hyunskki` 저장소의 **Contents: Read and write** 권한이 필요합니다. 계정과 저장소 쓰기 권한을 확인하며 실제 변경 권한은 GitHub가 검사합니다. GitHub 계정 비밀번호를 입력하는 방식은 아닙니다.

편집 기능은 **관리 페이지에서 로그인에 성공한 뒤에만** 표시합니다. 공개 페이지의 편집 링크는 제거했습니다. 로그아웃하면 편집기를 다시 숨기고 토큰을 지웁니다.

- **블로그:** Markdown 서식 버튼, 미리보기, 기기 임시저장, `.md` 가져오기·내려받기, 이미지 업로드, 기존 글 수정·삭제
- **소개:** 섹션별 내용·제목 수정, 이미지 첨부, 추가·삭제·순서 변경, 전체 Markdown 편집, 연락처와 PDF 수정
- **경력:** 회사·직무·기간·현재 재직 여부·로고 수정과 항목 추가·순서 변경
- **프로젝트:** 분류의 이름·설명·로고·대표 이미지·순서 변경, 상세 항목 작성·수정·삭제와 분류 변경

텍스트는 **발행하기 / 수정 내용 저장**을 눌러야 GitHub에 반영됩니다. 이미지·PDF 업로드는 즉시 저장되며 페이지 저장과 별개입니다. 이미지는 PNG/JPG/GIF/WebP 최대 5MB, PDF는 최대 10MB를 지원합니다. 소개 페이지 자체는 삭제할 수 없으며 항목을 삭제해도 첨부 파일과 하위 항목은 자동 삭제하지 않습니다.

토큰은 메모리에만 두고 새로고침·로그아웃 시 지웁니다. 임시 글은 브라우저의 localStorage에 남습니다. 다른 곳에서 변경된 파일은 SHA 충돌로 덮어쓰기를 막으므로 편집본을 내려받아 보관한 뒤 최신 내용과 합쳐 주세요. 자세한 사용법은 [작성·편집 안내](docs/WRITING.md)를 참고하세요.

## 로컬 미리보기

저장소 폴더에서 Node.js로 실행합니다.

```powershell
node scripts/preview.cjs
```

[첫 화면](http://127.0.0.1:4173/hyunskki/) · [포트폴리오](http://127.0.0.1:4173/hyunskki/portfolio/) · [블로그](http://127.0.0.1:4173/hyunskki/blog/) · [관리](http://127.0.0.1:4173/hyunskki/admin/)

이 서버는 Ruby 없이 화면과 편집기를 확인하기 위한 보조 도구로 제한된 Liquid와 기본 Markdown만 지원합니다. 정식 Jekyll 빌드와 결과가 다를 수 있습니다. 게시글은 서버 시작 시 읽으므로 파일을 추가·수정했다면 서버를 다시 실행하세요.

**로컬 관리 화면에서도 실제 토큰으로 발행·수정·삭제하면 GitHub 저장소가 변경됩니다.** 편집기는 관리자 로그인 후에만 표시됩니다. 로그인·저장 동작은 외부 호출 없는 모의 API 테스트로 검증합니다.

## 테스트와 정식 빌드

외부 API를 호출하지 않는 테스트:

```powershell
node --test tests/*.test.cjs
```

Ruby와 Bundler가 설치된 환경에서 정식 Jekyll 빌드·실행:

```powershell
bundle install
bundle exec jekyll build --trace
bundle exec jekyll serve --baseurl /hyunskki
```

실행한 검사와 빌드·화면 확인의 제약은 [검증 기록](docs/VERIFICATION.md)에 구분해 기록합니다.

## 배포

`main`에 push하면 GitHub Actions의 Jekyll 빌드와 Pages 배포가 실행됩니다. 관리 화면의 저장 역시 설정된 GitHub 브랜치에 커밋을 만듭니다. 저장·push 성공과 배포 완료는 별개이므로 저장소의 Actions에서 결과를 확인하세요.

사이트 주소와 관리 대상은 [_config.yml](_config.yml)의 `url`, `baseurl`, `editor.owner/repo/branch`로 설정합니다. 현재 대상은 `gustjr7879/hyunskki`의 `main`이며 `baseurl`은 `/hyunskki`입니다.

## 파일과 문서

| 경로 | 역할 |
| --- | --- |
| `_posts/` | 블로그 Markdown 원문 |
| `portfolio/index.md` | 소개·연락처·경력·프로젝트 분류 설정 |
| `portfolio/projects/`, `portfolio/research/` | 프로젝트·연구 상세 페이지 |
| `admin/`, `assets/js/editor*.js`, `assets/js/page-editor.js` | 홈페이지 편집기 |
| `_layouts/`, `_includes/`, `assets/css/` | 화면 구성과 스타일 |
| `assets/notion/`, `docs/notion-source/` | 이전한 첨부 파일과 Notion 원본 보관본 |
| `assets/posts/` | 블로그 도표 등 게시글 첨부 |
| `scripts/`, `tests/` | 미리보기·이전 도구와 모의 API 테스트 |

- [디자인 기준](DESIGN.md)
- [Notion 이전 범위·재가져오기 주의사항](docs/PORTFOLIO-CONTENT.md)
- [로고·글꼴 출처](docs/LOGO-SOURCES.md)
- [작성 방법·개발 환경·Impeccable 설치 안내](docs/WRITING.md)

Notion을 다시 가져오면 개별 프로젝트의 편집본이 덮어써질 수 있으므로 먼저 보관하세요. 원본과 첨부는 `.gitattributes`에서 줄바꿈 자동 변환을 끄고 가져오기 기록의 해시로 검증합니다.

## 테마 출처

[Ramme Jekyll Theme](https://github.com/TaylanTatli/Ramme)를 바탕으로 포트폴리오·블로그와 관리 화면을 재구성했습니다. 라이선스는 [LICENSE](LICENSE)를 참고하세요.
