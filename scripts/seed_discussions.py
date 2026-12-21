#!/usr/bin/env python3
"""오토머니노트 Discussions 시드 글 생성 (GitHub Actions GITHUB_TOKEN 사용)."""
import json
import os
import sys
import urllib.request
from pathlib import Path

API = "https://api.github.com/graphql"
TOKEN = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
REPO_OWNER = "mindplus2"
REPO_NAME = "automoneynote"
ROOT = Path(__file__).resolve().parent.parent


def gql(query, variables=None):
    body = json.dumps({"query": query, "variables": variables or {}}).encode()
    req = urllib.request.Request(
        API,
        data=body,
        headers={
            "Authorization": f"Bearer {TOKEN}",
            "Content-Type": "application/json",
            "User-Agent": "automoneynote-seed",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.load(r)
    if data.get("errors"):
        raise RuntimeError(json.dumps(data["errors"], ensure_ascii=False))
    return data["data"]


def main():
    manifest = json.loads((ROOT / "seeds" / "manifest.json").read_text(encoding="utf-8"))

    repo = gql(
        """query($owner:String!,$name:String!){
          repository(owner:$owner, name:$name){
            id
            discussions(first:100){ nodes { id title } }
            labels(first:100){ nodes { id name } }
          }
        }""",
        {"owner": REPO_OWNER, "name": REPO_NAME},
    )["repository"]
    repo_id = repo["id"]
    existing = {d["title"] for d in repo["discussions"]["nodes"]}
    labels = {l["name"]: l["id"] for l in repo["labels"]["nodes"]}

    for item in manifest:
        title = item["title"]
        if title in existing:
            print("skip (exists):", title)
            continue
        body = (ROOT / "seeds" / item["file"]).read_text(encoding="utf-8")
        created = gql(
            """mutation($rid:ID!,$cid:ID!,$t:String!,$b:String!){
              createDiscussion(input:{repositoryId:$rid, categoryId:$cid, title:$t, body:$b}){
                discussion { id url number }
              }
            }""",
            {"rid": repo_id, "cid": item["categoryId"], "t": title, "b": body},
        )["createDiscussion"]["discussion"]
        did = created["id"]
        print("created:", created["url"])

        label_ids = [labels[l] for l in item.get("labels", []) if l in labels]
        if label_ids:
            gql(
                """mutation($id:ID!,$labels:[ID!]!){
                  addLabelsToLabelable(input:{labelableId:$id, labelIds:$labels}){ clientMutationId }
                }""",
                {"id": did, "labels": label_ids},
            )
        for reaction in item.get("reactions", []):
            try:
                gql(
                    """mutation($id:ID!,$c:ReactionContent!){
                      addReaction(input:{subjectId:$id, content:$c}){ reaction { content } }
                    }""",
                    {"id": did, "c": reaction},
                )
            except Exception as e:  # noqa: BLE001
                print("reaction failed:", reaction, e, file=sys.stderr)
    print("done")


if __name__ == "__main__":
    main()
