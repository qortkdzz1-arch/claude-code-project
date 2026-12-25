# claude-code-project

만약연구소(@iflab2100) 유튜브 쇼츠 제작 작업물.

## 구성
- `.claude/skills/iflab-shorts/SKILL.md`: 채널 분석과 쇼츠 제작 공식 (Claude Code 프로젝트 스킬)
- `shorts_yisunsin/`: 이순신 · 12척의 기적 쇼츠
  - `이순신_12척_쇼츠_최종.mp4`: 업로드용 재편집본 (40초)
  - `이순신_12척_동기부여_쇼츠.mp4`: 첫 버전 (59초)
  - `thumbnail_vertical.png`, `thumbnail_16x9.png`: 썸네일
  - `유튜브_업로드_가이드.md`: 제목, 설명, 태그, 고정 댓글

## 다시 만들기 (재편집본)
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
