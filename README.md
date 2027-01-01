# claude-code-project

만약연구소(@iflab2100) 유튜브 쇼츠 제작 작업물.

## 구성
- `.claude/skills/iflab-shorts/SKILL.md`: 채널 분석과 쇼츠 제작 공식 (Claude Code 프로젝트 스킬)
- `.claude/skills/remotion-*`: Remotion 공식 에이전트 스킬 14종 ([remotion-dev/skills](https://github.com/remotion-dev/skills), v4.0.551)
- `remotion_iflab/`: Remotion 렌더링 템플릿 (브랜드 헤더, 단어별 자막, 테두리 글자, 캐피털 게이트 훅 데모). 실행: `npm install && npx remotion studio` 또는 `npx remotion render HookDemo out/hook_demo.mp4`
- `shorts_genes9/`: 엄마 아빠한테 물려받은 9가지 (Remotion으로 만든 첫 쇼츠, 48.6초)
  - `유전_9가지_쇼츠.mp4`, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`
  - 코드는 `remotion_iflab/src/genes9/`, 준비 스크립트는 `remotion_iflab/scripts/prep_short.py`
- `.claude/skills/premium-3d-timelapse/`: 고퀄 3D 기준 스킬 (여의도 100년 AI 타임랩스 분석). 키트 `remotion_iflab/src/kit/realism.tsx`, 예제 `src/kit/ProDemo.tsx`, 데모 영상 `benchmark/realism_kit_demo.mp4`, Pro 레이어 `benchmark/realism_kit_demo_pro.mp4`, 비교 `benchmark/realism_before_after.mp4` (타임랩스 요청 때 사용)
- `benchmark/인기쇼츠_분석_2026-12-29.md`: 같은 장르 한국 쇼츠 약 290개 조회수 비교와 도입 규칙 (스킬 0-1번에 반영)
- `shorts_resolution/`: 새해 결심, 어차피 작심삼일? (모션그래픽 쇼츠, 30초). 1월 1일 시즌 주제, 46% vs 4% 반박 + '하자' 목표 팁
  - `새해결심_작심삼일_쇼츠.mp4`, 썸네일 2종, `유튜브_업로드_가이드.md`. 코드는 `remotion_iflab/src/resolution/`
- `shorts_attract/`: 여자가 남자 볼 때 1순위는? (모션그래픽 쇼츠, 29초). 키·상체 힘(어깨)·얼굴을 연구 3개로 비교, 실루엣 그래픽
  - `여자가_남자볼때_1순위_쇼츠.mp4`, 썸네일 2종, `유튜브_업로드_가이드.md`. 코드는 `remotion_iflab/src/attract/`
- `shorts_omakase/`: 오마카세는 고급 식당이 아니다? (사진 쇼츠, 28초). 사용자가 찍은 오마카세 사진 8장으로 만든 사진 편집 영상(켄번스 확대·이동, 크로스페이드, 이름표, 비교 카드)
  - `오마카세_vs_파인다이닝_쇼츠.mp4`, 썸네일 2종, `유튜브_업로드_가이드.md`. 코드는 `remotion_iflab/src/omakase/`, 사진은 `remotion_iflab/public/omakase/`
- `shorts_busan/`: 부산역, 처음엔 여기가 아니었다? (3D 타임랩스, 29초). premium-3d-timelapse 스킬 + Pro 레이어 첫 적용: 고정 드론 구도, 1910 붉은 벽돌 역사 → 1953 대화재 → 1969 초량 → 2004 유리 역사(사용자 사진 참고), 화재 순간 음악 +6dB
  - `부산역_타임랩스_3D_쇼츠.mp4`, 썸네일 2종, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/busan/`, 음악 swell은 `scripts/swell_mix.py`
- `shorts_jamsil/`: 잠실이 원래 섬이었다? (3D 타임랩스 쇼츠, 33초). 벤치마크 적용 첫 편: 아는 장소 3D 타임랩스 + "석촌호수의 정체" 반전
  - `잠실이_섬이었다_3D_쇼츠.mp4`, 썸네일 2종(조선 섬 / 지금 분할 + "진짜!" 도장), `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/jamsil/`
- `shorts_amazon/`: 만약 아마존이 없다면? (3D 쇼츠, 39초). 숲이 사라지는 훅, 산소 오해 반전, 증산작용·날아다니는 강·커피·탄소·티핑 포인트
  - `만약_아마존이_없다면_3D_쇼츠.mp4`, 디자인 썸네일 2종(`thumbnail_vertical.png`, `thumbnail_16x9.png`: 숲/황무지 분할 + '숨 못 쉰다? 아님!'), `유튜브_업로드_가이드.md`, `script.json`
  - 코드는 `remotion_iflab/src/amazon/`, 썸네일은 `npx remotion still AmazonThumbV/AmazonThumbH --gl=swangle`. 공통 아웃트로는 `src/outro.tsx`
- `shorts_ramen/`: 라면 한 봉지 가격 변천사 (3D 쇼츠, 28초). 짜장면 편과 같은 3D 엔진(`theme="ramen"`), 1963년 버스와 비교하는 반전, 화면 두 번 톡톡 + 좋아요·구독·알림 설정 아웃트로
  - `라면_가격_3D_쇼츠.mp4`, `thumbnail_vertical.png`, `유튜브_업로드_가이드.md`, `script.json`. 코드는 `remotion_iflab/src/ramen/`
- `shorts_jjajang/`: 짜장면 가격과 배달 변천사 (3D 쇼츠, 32초). three.js(@remotion/three)로 만든 로우폴리 3D 거리, 연도별로 가게, 건물, 배달 수단(자전거 → 오토바이 → 배달앱 → 배달로봇)이 바뀜
  - `짜장면_가격_3D_쇼츠.mp4`, `thumbnail_vertical.png`, `유튜브_업로드_가이드.md`(다시 만드는 명령 포함), `script.json`
  - 코드는 `remotion_iflab/src/jjajang/`. 클라우드에는 GPU가 없어 `--gl=swangle`로 렌더링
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
