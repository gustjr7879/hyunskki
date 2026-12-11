# Hyunskki visual system

A white and blue product-style portfolio and blog. Identity and contacts come first, followed by the full introduction, company experience, skills and education, then grouped projects. The root still offers Portfolio and Blog.

## Visual language

White #ffffff, blue #245ee9, dark text #19283a, secondary text #62748a, rules #e4ebf3 and a restrained pale-blue wash. No scrolling color changes, full-screen scenes or decorative hero artwork. The actual imported project images provide visual context.

Pretendard v1.3.9 uses the dynamic-subset CDN documented by its author, with system sans-serif fallbacks. The hyunskki. wordmark is 32px on desktop and 28px on mobile. A 1120px shell holds a 46px Korean name, 20px English name and 16px introduction. Reading sections use a left label and a right content column. The mobile name is 39px and sections become one column.

Career rows align period, original logo and company/role. Current employment is marked in blue. The latest user statement identifies Woori Investment & Securities as current; its unknown role/start and Shinhan DS's unknown end are not invented. Academic and activity dates use compact tables. Company logos retain their colors and proportions in 156 x 40px slots, with images bounded to 144 x 32px. Woori is enlarged in both career rows and project groups to a 208 x 56px slot with a 208 x 48px image; career logo columns reserve 208px. White and transparent image margins are cropped at logo upload and, where CORS permits, on public display. External logo sources are recorded in docs/LOGO-SOURCES.md; they are not locally downloaded or visually verified.

## Browsing hierarchy

Landing choices are fully clickable bordered cards with persistent blue action labels and arrows. Buttons and navigation have 2px corners, while interactive project cards have 3px corners. Hover and keyboard focus strengthen borders and underline action text. Cards use white backgrounds without floating shadows or lift animations. Header navigation uses rectangular outlined links and a filled current-page state. The header can grow when navigation wraps on narrow screens. References: [IBM Carbon button specifications](https://carbondesignsystem.com/components/button/style/) and [GOV.UK buttons](https://design-system.service.gov.uk/components/button/).

Profile and contact -> project group -> compact choices -> details. Five editable group configurations cover Woori, Shinhan, HDC LABS, personal work and research. Woori has four owner-described projects: data mart / AI Analyst, ontology, organizational / work knowledge map Agent, and research Agent. Dates and performance metrics were not supplied and are omitted. The original 33 details remain: research 12, HDC 8, Shinhan 8 including five M365 department children, personal 5.

Group choices use two columns on desktop and one on mobile, mixing text and a small actual project capture. A group representative image may be set explicitly or derived from the first project image. Inner choices use three columns on desktop and two below 900px; below 360px they use one. Full titles remain readable, descriptions are clamped to two lines. Project covers may be changed separately from the body.

Parent-child relationships and all static links work without JavaScript. Local search retains a matching child's parent context. Project thumbnails have a slight hover scale; reduced motion removes the transition. Landing cards remain stationary in all interaction states.

## Editing and persistence

The owner editor includes page blocks, career/logo rows and group settings. Section title/body editing, add/delete/move and Markdown mode are available. Logo and PDF uploads update their own fields rather than inserting body Markdown. Profile names, summary, contacts, company rows, group wording/order/logos/covers and project covers are managed through the website.

The body remains Markdown with level-two section headings. Career and group arrays live in the profile's YAML front matter as JSON-compatible values. One SHA-protected profile save commits body and settings together. Public templates, settings.json, navigation, list labels and sitemap derive from the same profile. No second JSON index save is needed. Current page edits are local drafts until explicitly saved. Asset uploads happen immediately and require a subsequent page save.

Saving, deleting and attaching content changes the repository without deploying Pages. A rectangular deployment panel above the editor lists pending files and offers a separate Publish action. The workflow ignores content-only pushes to posts, portfolio and uploads, then builds the default branch on the explicit publish-site repository dispatch. Existing Contents write access is sufficient. Code/configuration pushes still deploy the complete current source, including pending content. A generated artifact-only deployment manifest identifies the public revision; comparison with the repository recovers pending changes after reload. Accepted requests are distinguished from successful publication, with manual status refresh and an Actions link. Uploaded image previews use session Blob URLs and authenticated reads of referenced pending image blobs; persisted Markdown retains normal public paths.

Group IDs and paths stay stable. Profile deletion remains blocked; project/post deletion is confirmed and SHA-protected. Authentication uses the existing owner-only GitHub token flow. The editor workspace starts hidden and inert, appears only after owner and repository write-permission checks succeed, and hides again on logout. Public pages contain no edit links. Section blocks include an image attachment button. Imported source archives and 47 original posts are unchanged. The importer preserves a profile with career metadata on later reimports, while imported detail edits still require backups.

## Verification

See docs/VERIFICATION.md for exact tests and environmental limits. Impeccable's installer previously failed with registry EACCES and is not installed. The dependency-free preview is not a Jekyll build. External image/font display, actual responsive layout and live publishing are not established by HTTP and mock tests.
