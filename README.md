# claude-code-project

만약연구소(@iflab2100) 유튜브 쇼츠 제작 작업물.

## 구성
- `.claude/skills/iflab-shorts/SKILL.md`: 채널 분석과 쇼츠 제작 공식 (Claude Code 프로젝트 스킬)
- `.claude/skills/my-voice/SKILL.md`: 내 목소리(복제)로 내레이션. 샘플 `voice/me/reference.wav`는 git에 올리지 않음. 엔진 `tools/myvoice_tts.py`, 쇼츠는 `prep_short.py ... me`
- `.claude/skills/remotion-*`: Remotion 공식 에이전트 스킬 14종 ([remotion-dev/skills](https://github.com/remotion-dev/skills), v4.0.551)
- `remotion_iflab/`: Remotion 렌더링 템플릿 (브랜드 헤더, 단어별 자막, 테두리 글자, 캐피털 게이트 훅 데모). 실행: `npm install && npx remotion studio` 또는 `npx remotion render HookDemo out/hook_demo.mp4`
- `shorts_genes9/`: 엄마 아빠한테 물려받은 9가지 (Remotion으로 만든 첫 쇼츠, 48.6초)
  - `유전_9가지_쇼츠.mp4`, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`
  - 코드는 `remotion_iflab/src/genes9/`, 준비 스크립트는 `remotion_iflab/scripts/prep_short.py`
- `shorts_womenpick/`: 여자가 남자 볼 때 1순위는? (실제 조사 숫자 기반, 31.6초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/womenpick/`
- `shorts_sunright/`: 동네 빌라 꼭대기가 깎인 이유, 일조권 사선제한 (28.7초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/sunright/`
- `shorts_omakase/`: 오마카세 vs 파인다이닝 (사용자 사진 8장 사용, 39.8초, 시청자 질문 + 새해 인사 엔딩). 개인 사진·영상·썸네일은 공개 저장소라 git 제외
  - `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/omakase/`
- `shorts_ddp/`: DDP 자리, 원래 뭐가 있었을까? (3D 타임랩스, 27.1초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/ddp/`, 3D 키트 `remotion_iflab/src/kit/`
- `shorts_jongmyo/`: 왕이 죽을 때마다 길어진 건물, 종묘 정전 (8컷, 35.0초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/jongmyo/`
- `shorts_super/`: 만약 한국이 상온 초전도체를 상용화한다면? (10컷, 40.1초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/superc/`
- `shorts_life5/`: 알고 보면 이유가 있던 생활 속 비밀 TOP 5 (목록형 카운트다운, 40.2초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/life5/`
- `shorts_top5/`: 알고 보면 이유가 있던 건물 속 비밀 TOP 5 (인기 영상 분석 후 목록형 카운트다운, 39.6초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`(인기 영상 분석 포함), `script.json`. 코드는 `remotion_iflab/src/top5/`
- `shorts_venice/`: 베네치아 vs 송도, 진흙 위 도시의 비밀 (8컷, 36.8초, 썸네일 3종, 송도 편 후속)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/venice/`
- `shorts_songdo/`: 갯벌 위에 세운 도시, 송도는 어떻게 버틸까? (9컷, 30.7초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/songdo/`
- `shorts_crown/`: 아파트 꼭대기 왕관의 정체 (6컷, 26.0초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/crown/`
- `shorts_agetaste/`: 여자들이 좋아하는 남자 얼굴, 나이마다 다르다 (9컷, 30.8초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/agetaste/`
- `shorts_firstlook/`: 여자들이 남자 볼 때 1위는 얼굴이 아닙니다 (8컷, 28.6초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/firstlook/`
- `shorts_sea/`: 만약 바다가 사라진다면? (6컷, 조회수 규칙 첫 적용, 24.3초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/sea/`
- `shorts_planedoor/`: 비행기는 왜 왼쪽 문으로만 탈까? (9컷, 녹아드는 전환, 39.4초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/planedoor/`
- `shorts_hangang/`: 만약 한강 물이 사라진다면? (9컷, 녹아드는 전환, 마지막에 한강의 역할 정리, 38.7초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/hangang/`
- `shorts_shoe/`: 운동화 맨 위 남는 구멍, 장식이 아닙니다 (12컷·그림 9종, 녹아드는 전환, 32.0초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/shoe/`
- `shorts_jeans/`: 청바지 작은 주머니, 동전 넣으라고 만든 게 아닙니다 (10컷·그림 8종, 녹아드는 전환, 35.2초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/jeans/`
- `shorts_sanxia/`: 만약 싼샤댐이 무너진다면? (13컷·그림 11종, 녹아드는 전환, 43.4초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/sanxia/`
- `shorts_fuel/`: 계기판 주유 표시 옆 작은 화살표, 장식이 아닙니다 (9컷·그림 7종, 29.8초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/fuel/`
- `shorts_pencap/`: 볼펜 뚜껑 구멍, 잉크 마르지 말라고 뚫은 게 아닙니다 (9컷·그림 8종, 36.8초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/pencap/`
- `shorts_elevator/`: 엘리베이터 거울, 얼굴 보라고만 있는 게 아닙니다 (10컷·그림 8종, 35.7초, 썸네일 3종, 내레이션 0.1초 분석·다듬기)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/elevator/`
- `shorts_phonerice/`: 물에 빠진 휴대폰, 쌀통에 넣으면 안 됩니다 (12컷·그림 10종, 40.8초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/phonerice/`
- `shorts_escalator/`: 에스컬레이터 옆 솔, 신발 닦는 용도 아닙니다 (조회수 노린 설계, 35.2초, 썸네일 3종)
  - mp4, `thumbnails/`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/escalator/`
- `shorts_cheoma/`: 한옥 처마가 긴 진짜 이유 (해 높이 76°·29°, 약 30°, 56.1초, InJoon +10%)
  - mp4, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/cheoma/`
- `shorts_janggyeong/`: 500년 동안 안 썩은 나무판의 비밀, 해인사 장경판전 (조선 건축 · 선조의 지혜, 57.2초, InJoon +10%)
  - mp4, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/janggyeong/`
- `shorts_sway/`: 튼튼한 빌딩은 안 흔들린다? 정반대 (통념 뒤집기 연출) (타이베이 101 쇠공, 53.2초, InJoon +10%)
  - mp4, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/sway/`
- `shorts_window/`: 만약 비행기 창문이 네모라면? (만약에 4편, 58.9초, InJoon +10%)
  - mp4, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/window/`
- `shorts_pyramid/`: 만약 피라미드를 반으로 자르면? (만약에 3편, 단면 반전, InJoon +10%, 39.2초)
  - mp4, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/pyramid/`
- `shorts_cheonggye/`: 청계천 물은 저절로 흐를까? (건축 미스터리 1편, 3D 도시 지도 스타일, InJoon +10%, 37.7초)
  - mp4, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/cheonggye/`
- `shorts_eiffel/`: 만약 에펠탑이 여름마다 키가 큰다면? (만약에 2편, 밝은 배경, InJoon, 39.4초)
  - mp4, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/eiffel/`
- `shorts_liberty/`: 만약 자유의 여신상이 구릿빛이었다면? (만약에 시리즈 1편, 밝은 배경, InJoon, 40.8초)
  - mp4, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/liberty/`
- `shorts_ice/`: 냉장고 없던 조선, 한여름에 얼음을? (석빙고, Remotion, 40초)
  - `조선_얼음_석빙고_쇼츠.mp4`, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/ice/`
- `shorts_yisunsin/`: 이순신 · 12척의 기적 쇼츠
  - `이순신_12척_쇼츠_최종.mp4`: 업로드용 재편집본 (40초)
  - `이순신_12척_동기부여_쇼츠.mp4`: 첫 버전 (59초)
  - `thumbnail_vertical.png`, `thumbnail_16x9.png`: 썸네일
  - `유튜브_업로드_가이드.md`: 제목, 설명, 태그, 고정 댓글

- `shorts_space_now/`: 우주의 '지금' (철학 쇼츠, 39초)
  - `우주의_지금_쇼츠.mp4`, 썸네일 2종, `유튜브_업로드_가이드.md`
  - `gfx.py`: 3D 느낌의 그래픽 엔진 (자전하는 행성, 성운, 은하 입자, 태양)
  - 다시 만들기: `python3 tts.py && python3 render.py && python3 audio.py`, 그다음 `ffmpeg -i video.mp4 -i audio.wav -c:v copy -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5 -shortest out.mp4`, 마지막으로 `python3 thumb.py`
- `sleep_space_1h/`: 잠들 때까지 우주 여행 (1시간, 가로 16:9)
  - 처음 약 17분은 내레이션 12챕터, 나머지는 4분짜리 앰비언트 루프를 반복
  - 썸네일, 업로드 가이드, 스크립트 포함. 완성 영상(234MB)은 GitHub 용량 제한(100MB)을 넘어서 저장소에 넣지 않음
  - 다시 만들기: `python3 tts.py && python3 render.py narrated && python3 render.py ambient && python3 audio.py`, 이어서 `concat.txt`(narrated 1번 + ambient_loop 11번)로 이어 붙이고 오디오를 합침 (README 아래 명령 참고)
- `sleep_space/`: 잠이 오는 우주 여행 (9분 30초, 가로 16:9 수면 내레이션)
  - `잠이_오는_우주여행.mp4`, `thumbnail.png`, `유튜브_업로드_가이드.md`
  - 다시 만들기: `python3 tts.py && python3 render.py && python3 audio.py`, 그다음 `ffmpeg -i video.mp4 -i audio.wav -c:v copy -c:a aac -b:a 160k -af loudnorm=I=-18:TP=-2 -shortest out.mp4`, 마지막으로 `python3 thumb.py` (먼저 `ffmpeg -ss 124 -i out.mp4 -frames:v 1 frame_saturn.png`)

## 빠르게 렌더링하기 (CPU 코어 전부 사용)
`tools/prender.py`는 영상을 여러 구간으로 나눠 코어마다 동시에 렌더링하고, 화질 손실 없이 이어 붙입니다.
```bash
python3 tools/prender.py shorts_space_now video.mp4 -- render.py            # 쇼츠: 117초 → 59초
python3 tools/prender.py sleep_space_1h narrated.mp4 -- render.py narrated  # 1시간 영상 내레이션 구간
python3 tools/prender.py sleep_space_1h ambient_loop.mp4 -- render.py ambient
```
새 렌더러를 만들 때는 `tools/part.py`의 `my_frames()`로 프레임 범위를, `out_name()`으로 출력 파일 이름을 받으면 됩니다. 각 프레임은 앞 프레임에 의존하지 않게 만들어야 합니다.

## 다시 만들기 (이순신 재편집본)
필요한 것: Python 3, ffmpeg, `pip install edge-tts pillow numpy`, 폰트 `fonts-nanum`, `fonts-noto-cjk`

```bash
cd shorts_yisunsin
python3 tts2.py      # 내레이션과 단어 타이밍 (script2.json)
python3 render2.py   # 화면 → video2.mp4
python3 audio2.py    # 배경음, 효과음 믹스 → audio2.wav
ffmpeg -i video2.mp4 -i audio2.wav -c:v copy -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5 -shortest out.mp4
python3 thumb.py     # 썸네일
```
첫 버전은 `tts.py` → `render.py` → `audio.py` 순서로 만듭니다. 프록시 환경에서는 tts 스크립트가 `/root/.ccr/ca-bundle.crt`와 `HTTPS_PROXY`를 사용합니다.

### 1시간 수면 영상 합치기
```bash
cd sleep_space_1h
(echo "file 'narrated.mp4'"; for i in $(seq 1 11); do echo "file 'ambient_loop.mp4'"; done) > concat.txt
ffmpeg -f concat -safe 0 -i concat.txt -c copy -t 3600 video_full.mp4
ffmpeg -i video_full.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -af "alimiter=limit=0.89" -c:a aac -b:a 160k -t 3600 out.mp4
```
