매일 아침 8시에 블로그·스토어·메일을 하나씩 열어 보는 게 제일 귀찮죠. GitHub Actions 무료 티어(공개 저장소는 사실상 무제한)로 **매일 정해진 시각에 파이썬 점검 스크립트를 돌리고 결과를 저장**하는 최소 골격이에요.

## 핵심 YAML (`/.github/workflows/daily-check.yml`)

```yaml
name: daily-check
on:
  schedule:
    - cron: '0 23 * * *'   # UTC 23:00 = KST 08:00
  workflow_dispatch:        # 수동 실행 버튼
permissions:
  contents: write           # 결과 파일을 커밋하기 위해
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - name: Run checks
        env:
          CHECK_SECRET: ${{ secrets.CHECK_SECRET }}
        run: python check.py
      - name: Commit result
        run: |
          git config user.name "bot"
          git config user.email "bot@users.noreply.github.com"
          git add data/ -A
          git diff --cached --quiet || git commit -m "chore: daily check $(date -u +%F)"
          git push
```

## 점검 스크립트 뼈대 (`check.py`)

```python
import json, os, urllib.request, datetime

def get_json(url, token=None):
    req = urllib.request.Request(url)
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

def main():
    today = datetime.date.today().isoformat()
    result = {"date": today, "ok": True, "notes": []}
    try:
        # 여기에 확인하고 싶은 API·페이지 점검을 넣으세요.
        result["notes"].append("check finished")
    except Exception as e:
        result["ok"] = False
        result["error"] = str(e)
    os.makedirs("data", exist_ok=True)
    with open(f"data/{today}.json", "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    main()
```

## 실전 팁
- `cron`은 **UTC 기준**이에요. 한국 08:00은 UTC 23:00(`0 23 * * *`)입니다.
- 비밀 값은 코드에 쓰지 말고 저장소 **Settings → Secrets**에 넣고 `${{ secrets.이름 }}`으로 꺼내요.
- 공개 저장소라도 `GITHUB_TOKEN`은 읽기 전용인 경우가 있어, 커밋이 필요하면 `permissions: contents: write`를 꼭 적어 주세요.
- GitHub Actions는 설정 시각에서 몇 분 늦게 실행될 수 있어요. 정확한 시각이 필요하면 외부 스케줄러를 같이 쓰세요.

⭐ 별점: ★★★★★
후기: 이 골격만 한 번 만들어 두면 매일 아침 확인하는 일이 "알림 보기"로 줄어요.
