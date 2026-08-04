#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""MajorGraph 本地服务：静态资源 + 知识图谱 RAG 对话 API。

对话链路（每位专家共用同一通用 Agent）：
  本地语料检索（expert_corpus + public sources）→ 国产 LLM 生成（OpenAI 兼容 API）
  未配置 LLM_API_KEY 时回退为纯本地语料作答（诚实、带 citations）。

依赖：
  - .env.local / .env：LLM_API_KEY（DeepSeek / 智谱 / 通义等 OpenAI 兼容 API）
  - 可选：LLM_BASE_URL（默认 https://api.deepseek.com/v1）、LLM_MODEL（默认 deepseek-chat）
  - 仅标准库，无需 pip install
"""
import json
import os
import socket
import socketserver
import sys
import urllib.request
import urllib.error
from http.server import SimpleHTTPRequestHandler
from urllib.parse import unquote, parse_qs, urlparse
from chat_quota import DailyExpertQuota

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DEFAULT_PORT = int(os.environ.get("SERVE_PORT", "8787"))
CHAT_LIMIT_MESSAGE = "对话次数已达上限，明日再来哦~"
CHAT_QUOTA = DailyExpertQuota(os.path.join(ROOT, ".tmp-chat-quota.sqlite3"))


# ── env 加载 ──────────────────────────────────────────────

def _load_env(root: str = ROOT, environ: dict | None = None):
    """从 .env.local / .env 加载环境变量；空环境值由文件配置补齐。"""
    environ = os.environ if environ is None else environ
    for candidate in (".env.local", ".env"):
        p = os.path.join(root, candidate)
        if os.path.isfile(p):
            try:
                with open(p, encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if not line or line.startswith("#") or "=" not in line:
                            continue
                        k, _, v = line.partition("=")
                        k = k.strip()
                        v = v.strip().strip("\"'")
                        if v and not environ.get(k):
                            environ[k] = v
            except Exception:
                pass


_load_env()

# 通用国产 LLM（OpenAI 兼容；DeepSeek / 智谱 / 通义均可）。兼容旧 FCFM_* 变量名。
LLM_API_KEY = os.environ.get("LLM_API_KEY") or os.environ.get("FCFM_AI_API_KEY", "")
LLM_BASE_URL = (os.environ.get("LLM_BASE_URL") or os.environ.get("FCFM_AI_BASE_URL", "https://api.deepseek.com/v1")).rstrip("/")
LLM_MODEL = os.environ.get("LLM_MODEL") or os.environ.get("FCFM_AI_MODEL") or "deepseek-chat"
AI_MAX_TOKENS = int(os.environ.get("LLM_MAX_TOKENS") or os.environ.get("FCFM_AI_MAX_TOKENS", "600"))
AI_TEMPERATURE = float(os.environ.get("LLM_TEMPERATURE") or os.environ.get("FCFM_AI_TEMPERATURE", "0.45"))

# ima 知识库配置
IMA_KB_ID = os.environ.get("IMA_KB_ID", "")
IMA_API_TOKEN = os.environ.get("IMA_API_TOKEN", "")  # 从 WorkBuddy ima connector 获取
IMA_BASE_URL = "https://ima.qq.com"


# ── ima 知识库检索 ────────────────────────────────────────

def _ima_search(kb_id: str, query: str, limit: int = 5) -> list[dict]:
    """调用 ima 知识库搜索 API，返回片段列表。

    每项格式: { "title": str, "snippet": str, "source": str }
    失败时返回空列表（不抛异常）。
    """
    if not IMA_API_TOKEN or not kb_id:
        return []
    url = f"{IMA_BASE_URL}/trpc/ima.wiki_openapi.KnowledgeOpenapi/SearchKnowledge"
    payload = json.dumps({
        "knowledge_base_id": kb_id,
        "query": query,
        "limit": limit,
    }).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {IMA_API_TOKEN}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            results = []
            # TRPC 响应结构: { result: { data: { items: [...] } } }
            items = _deep_get(data, ["result", "data", "items"]) or []
            for it in items:
                results.append({
                    "title": it.get("title", ""),
                    "snippet": it.get("content") or it.get("snippet", ""),
                    "source": it.get("source_name") or it.get("media_name", ""),
                })
            return results
    except Exception as exc:
        print(f"[ima-search] warning: {exc}", file=sys.stderr)
        return []


def _deep_get(obj: dict, keys: list):
    """安全地按 key 链取值。"""
    for k in keys:
        if isinstance(obj, dict):
            obj = obj.get(k)
        else:
            return None
    return obj


# ── 通用 LLM 调用（OpenAI 兼容） ──────────────────────────

def _llm_chat(messages: list[dict]) -> str:
    """调用 OpenAI 兼容 chat completion（DeepSeek / 智谱 / 通义…），返回 assistant 文本。"""
    url = f"{LLM_BASE_URL}/chat/completions"
    payload = json.dumps({
        "model": LLM_MODEL,
        "messages": messages,
        "max_tokens": AI_MAX_TOKENS,
        "temperature": AI_TEMPERATURE,
    }).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {LLM_API_KEY}",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=40) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        return data["choices"][0]["message"]["content"]


# ── Figure persona 加载 ───────────────────────────────────

def _load_figure(major: str, fid: str) -> dict | None:
    """加载人物 JSON 真相源；无正式 figure 时回退 showcase 种子。"""
    p = os.path.join(ROOT, "content", "majors", major, "figures", fid + ".json")
    if os.path.isfile(p):
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    return _load_showcase_expert(major, fid)


def _load_showcase_expert(major: str, fid: str, expert_name: str = "", snapshot: dict | None = None) -> dict | None:
    """从 showcase.json 或请求快照构造最小 figure，供 stub / persona 对话。"""
    if snapshot and snapshot.get("name"):
        return _figure_from_showcase_row(snapshot, major)

    showcase_path = os.path.join(ROOT, "content", "major_atlas", "showcase.json")
    if not os.path.isfile(showcase_path):
        return None
    with open(showcase_path, encoding="utf-8") as f:
        atlas = json.load(f)
    major_obj = next((m for m in atlas.get("majors", []) if m.get("id") == major), None)
    if not major_obj:
        return None

    experts = major_obj.get("experts", [])
    expert = None
    if expert_name:
        expert = next((e for e in experts if e.get("name") == expert_name), None)
    if expert is None and isinstance(fid, str) and fid.startswith("showcase:"):
        parts = fid.split(":")
        if len(parts) >= 3 and parts[1] == major:
            try:
                expert = experts[int(parts[2])]
            except (ValueError, IndexError):
                expert = None
    if expert is None and experts:
        expert = experts[0]
    if not expert:
        return None
    row = dict(expert)
    row["agent"] = major_obj.get("agent")
    return _figure_from_showcase_row(row, major)


def _figure_from_showcase_row(row: dict, major: str) -> dict:
    quote = row.get("quote") or ""
    return {
        "id": row.get("id") or f"showcase-{major}",
        "name": row.get("name", "专家"),
        "nameEn": row.get("nameEn", ""),
        "quotes": [{"text": quote, "source": "showcase 展示种子（待补正式 source）"}] if quote else [],
        "persona": {
            "speakStyle": (row.get("agent") or {}).get("style") or row.get("role") or "专业、克制",
            "scope": [row.get("work", ""), row.get("book", "")],
            "forbidden": ["伪造引文", "编造未给出的著作页码"],
        },
        "works": [{"name": row.get("work", ""), "note": row.get("why", "")}],
        "_source": "showcase",
    }


def _load_expert_corpus() -> dict:
    p = os.path.join(ROOT, "content", "major_atlas", "expert_corpus.json")
    if not os.path.isfile(p):
        return {"experts": {}}
    with open(p, encoding="utf-8") as f:
        return json.load(f)


_SKILLS_CACHE: dict | None = None
_SOURCES_INDEX_CACHE: dict | None = None


def _load_skill_index() -> dict:
    global _SKILLS_CACHE
    if _SKILLS_CACHE is not None:
        return _SKILLS_CACHE
    p = os.path.join(ROOT, "content", "major_atlas", "skills", "index.json")
    if not os.path.isfile(p):
        _SKILLS_CACHE = {"experts": {}}
        return _SKILLS_CACHE
    with open(p, encoding="utf-8") as f:
        _SKILLS_CACHE = json.load(f)
    return _SKILLS_CACHE


def _load_sources_index() -> dict:
    global _SOURCES_INDEX_CACHE
    if _SOURCES_INDEX_CACHE is not None:
        return _SOURCES_INDEX_CACHE
    p = os.path.join(ROOT, "content", "major_atlas", "skills", "sources_index.json")
    if not os.path.isfile(p):
        _SOURCES_INDEX_CACHE = {"experts": {}}
        return _SOURCES_INDEX_CACHE
    with open(p, encoding="utf-8") as f:
        _SOURCES_INDEX_CACHE = json.load(f)
    return _SOURCES_INDEX_CACHE


def _expert_key(major_id: str, expert_name: str) -> str:
    return f"{major_id}:{expert_name}"


def _public_source_chunks(major_id: str, expert_name: str) -> list[dict]:
    idx = _load_sources_index()
    return list(idx.get("experts", {}).get(_expert_key(major_id, expert_name), []))


def _expert_sources_meta(major_id: str, expert_name: str) -> dict:
    key = _expert_key(major_id, expert_name)
    skill_idx = _load_skill_index()
    meta = skill_idx.get("experts", {}).get(key)
    chunks = _public_source_chunks(major_id, expert_name)
    return {
        "expertId": key,
        "skillActive": bool(meta),
        "skillPath": (meta or {}).get("skill_path", ""),
        "sourceCount": len(chunks),
        "sources": [
            {
                "source_id": c.get("source_id", ""),
                "title": c.get("title", ""),
                "url": c.get("url", ""),
                "author": c.get("author", ""),
                "type": c.get("type", ""),
                "license": c.get("license", ""),
                "summary": (c.get("text") or "")[:240],
            }
            for c in chunks
        ],
    }


def _perspective_prefix(expert_name: str, major_id: str) -> str:
    """不再插入回复正文；免责声明改由前端固定展示。"""
    return ""


def _clean_chunk_text(text: str) -> str:
    t = (text or "").strip()
    for junk in (
        "对话中应结合问题展开，而不是只重复这一句。",
        "对话中应结合问题展开，而不是只重复这一句",
        "常被提起的说法：",
    ):
        t = t.replace(junk, "")
    if t.startswith("「") and "」" in t:
        inner = t.split("」", 1)[0].strip("「")
        if len(inner) < 80:
            return inner
    if t.startswith("围绕「") and "核心线索" in t:
        return ""
    return t.strip()


def _dedupe_chunks(chunks: list[dict]) -> list[dict]:
    rows: list[tuple[str, dict]] = []
    for c in chunks:
        t = _clean_chunk_text(c.get("text") or "")
        if t and len(t) >= 4:
            rows.append((t, c))
    rows.sort(key=lambda x: len(x[0]), reverse=True)
    kept: list[tuple[str, dict]] = []
    for t, c in rows:
        if any(t != ot and (t in ot or ot in t) for ot, _ in kept):
            continue
        kept.append((t, c))
    out: list[dict] = []
    for t, c in kept:
        nc = dict(c)
        nc["text"] = t
        out.append(nc)
    return out


def _is_mostly_english(text: str) -> bool:
    if not text:
        return False
    letters = sum(1 for c in text if ("A" <= c <= "Z") or ("a" <= c <= "z"))
    return letters / max(len(text), 1) > 0.45


def _score_chunk(question: str, chunk: dict) -> float:
    """中文友好打分：主题加权 + 语料类型偏好。"""
    text = f"{chunk.get('title', '')} {chunk.get('text', '')}"
    q = question.strip().lower()
    hay = text.lower()
    if not q or not hay:
        return 0.0
    chars = [c for c in q if not c.isspace() and c not in "？?。，、；;！!"]
    terms = set()
    for i in range(len(chars) - 1):
        terms.add(chars[i] + chars[i + 1])
    for w in q.replace("？", " ").replace("?", " ").split():
        if len(w) >= 2:
            terms.add(w)
    hit = float(sum(1 for t in terms if t and t in hay))

    topic_boost = {
        "美": ["美", "有用", "不美", "beauty", "useful", "beautiful"],
        "有用": ["有用", "美", "useful"],
        "主张": ["主张", "名言", "誓言", "ethic", "oath"],
        "名言": ["名言", "箴言", "不要拥有", "不伤害", "aphorism", "oath"],
        "誓言": ["誓言", "oath", "ethic", "patient", "harm", "不伤害", "保密", "医生"],
        "伦理": ["伦理", "ethic", "oath", "harm", "patient", "不伤害"],
        "医学": ["医学", "medicine", "physician", "patient", "疾病"],
        "工艺": ["工艺", "手工", "材料", "craft", "art"],
        "为什么": ["为何", "重要", "因为"],
        "重要": ["重要", "为何", "奠定", "起点"],
        "教育": ["教育", "学习", "education", "learn", "民主"],
        "法治": ["法治", "法律", "law", "justice", "政体"],
        "分工": ["分工", "wealth", "labour", "labor", "market"],
        "城市": ["城市", "urban", "规划", "planning", "宪章", "功能"],
        "保护": ["保护", "遗产", "heritage", "文物", "城墙", "历史"],
        "现代": ["现代", "modern", "主义", "五要点", "模数"],
        "复杂": ["复杂", "矛盾", "context", "语境", "符号"],
    }
    for key, words in topic_boost.items():
        if key in question:
            hit += sum(1.5 for w in words if w.lower() in hay or w in text)

    kind = chunk.get("kind") or ""
    if kind == "curated_zh":
        hit += 2.5
        if "对话中应结合问题展开" in text or "核心线索是" in text:
            hit -= 3.5
    elif kind == "literature":
        hit += 2.2
    elif kind == "public_source":
        hit += 2.0
    elif kind == "quote":
        hit += 1.2
    elif kind == "public_domain":
        hit += 1.0
    elif kind == "work":
        hit -= 0.8
    elif kind == "booklist":
        hit -= 1.2

    # 中文提问时，大幅降低英文长摘录权重（避免答非中文）
    zh_q = any("\u4e00" <= c <= "\u9fff" for c in question)
    if zh_q and _is_mostly_english(text):
        hit *= 0.15

    if "名言" in question or "五句" in question or "几句" in question:
        if kind in {"curated_zh", "quote"} or len((chunk.get("text") or "")) < 120:
            hit += 2.0
    if "誓言" in question:
        if any(w in text for w in ("誓言", "oath", "ethic", "不伤害", "保密", "patient")):
            hit += 3.0
        if kind == "work":
            hit -= 2.0
    return hit


def _compose_local_reply(name: str, question: str, top: list[dict], weak: bool) -> str:
    """把检索片段收成可读短答，不要套话前缀。"""
    q = (question or "").strip()
    if len(q) <= 4 and not any(k in q for k in ("美", "主张", "名言", "誓言", "为什么", "为何", "重要", "是谁", "什么", "怎么", "如何", "作品", "书", "工艺", "设计", "红屋", "伦理")):
        if q in {"哈哈", "呵呵", "嘻嘻", "嗯", "哦", "喔", "好", "你好", "在吗", "hi", "hello"} or len(q) <= 2:
            return f"你好。想了解{name}的话，可以直接问他的主张、代表工作，或为什么重要。"

    if not top:
        return "暂时没有可核对的材料。"

    top = _dedupe_chunks(top)
    if not top:
        return "暂时没有可核对的材料。"

    # 多句名言：逐条列出
    want_n = 5 if ("五" in q and "名言" in q) else (3 if ("名言" in q and any(x in q for x in ("几", "多", "三", "两"))) else 0)
    if want_n or ("名言" in q and ("说" in q or "列" in q or "给" in q)):
        n = want_n or 5
        lines = []
        for i, c in enumerate(top[:n], 1):
            t = (c.get("text") or "").strip().replace("\n", " ")
            if len(t) > 160:
                t = t[:160] + "…"
            lines.append(f"{i}. {t}")
        return "\n".join(lines) if lines else "暂时没有可核对的材料。"

    # 誓言专题：合并多条策展要点
    if "誓言" in q or ("伦理" in q and "医" in q):
        lines = [f"关于希波克拉底誓言（{name}传统），可以抓住这几条："] if "希波" in name or "誓言" in q else [f"关于{name}相关伦理，材料里强调："]
        for i, c in enumerate(top[:5], 1):
            t = (c.get("text") or "").strip()
            if len(t) > 180:
                t = t[:180] + "…"
            lines.append(f"{i}. {t}")
        if name == "希波克拉底":
            lines.append("说明：这是历史文献阐释，不是诊疗建议。")
        return "\n".join(lines)

    lead = (top[0].get("text") or "").strip()
    return lead


def _retrieve_top_chunks(major_id: str, expert_name: str, question: str, figure: dict) -> tuple[list[dict], bool, bool]:
    """本地语料检索：返回 (top_chunks, weak, has_pub_sources)。所有对话模式共用。"""
    corpus = _load_expert_corpus()
    name = expert_name or figure.get("name", "专家")
    key = f"{major_id}:{name}"
    entry = corpus.get("experts", {}).get(key)
    if not entry:
        for _k, v in corpus.get("experts", {}).items():
            if v.get("name") == figure.get("name") or v.get("name") == expert_name:
                entry = v
                break
    chunks = (entry or {}).get("chunks") or []
    pub = _public_source_chunks(major_id, name)
    if pub:
        chunks = list(chunks) + pub
    if not chunks:
        quotes = figure.get("quotes") or []
        if quotes:
            chunks = [{
                "title": f"{name} · 名言",
                "text": quotes[0].get("text", ""),
                "source": quotes[0].get("source", "展示材料"),
                "kind": "quote",
            }]

    ranked = sorted(((_score_chunk(question, c), c) for c in chunks), key=lambda x: x[0], reverse=True)
    zh_q = any("\u4e00" <= c <= "\u9fff" for c in question)
    if zh_q:
        ranked = [(s, c) for s, c in ranked if not _is_mostly_english(c.get("text") or "") or c.get("kind") == "curated_zh"] or ranked
    # 名言请求：优先 curated/quote，去重
    if "名言" in question:
        picked = []
        seen = set()
        for s, c in ranked:
            t = (c.get("text") or "").strip()
            if not t or t in seen:
                continue
            if c.get("kind") in {"curated_zh", "quote"} or s >= 2:
                picked.append(c)
                seen.add(t)
            if len(picked) >= 5:
                break
        if len(picked) < 3:
            for s, c in ranked:
                t = (c.get("text") or "").strip()
                if t and t not in seen and c.get("kind") != "booklist":
                    picked.append(c)
                    seen.add(t)
                if len(picked) >= 5:
                    break
        return picked, len(picked) < 2, bool(pub)
    strong = [c for s, c in ranked if s >= 2.0][:3]
    if strong:
        return strong, False, bool(pub)
    if ranked and ranked[0][0] > 0:
        return [c for _, c in ranked[:4]], False, bool(pub)
    if chunks:
        preferred = [c for c in chunks if c.get("kind") in {"curated_zh", "quote", "why"}][:3]
        return (preferred or chunks[:2]), True, bool(pub)
    return [], True, False


def _citations_of(top: list[dict]) -> list[dict]:
    return [{
        "title": c.get("title", ""),
        "source": c.get("source", ""),
        "url": c.get("url") or c.get("source", ""),
        "source_id": c.get("source_id", ""),
        "kind": c.get("kind", ""),
    } for c in top[:5]]


def _answer_from_local_corpus(major_id: str, expert_name: str, question: str, figure: dict) -> tuple[str, list[dict], str]:
    """无外部 LLM 时：用本地语料包检索后诚实作答。"""
    name = expert_name or figure.get("name", "专家")
    top, weak, pub = _retrieve_top_chunks(major_id, expert_name, question, figure)
    if not top:
        return ("关于这个问题，暂时没有可核对的材料，不能编造。", [], "local")
    reply = _compose_local_reply(name, question, top, weak)
    return reply, _citations_of(top), "local+sources" if pub else "local"

def _build_rag_prompt(figure: dict, question: str, contexts: list[dict]) -> list[dict]:
    """构建 RAG 对话的 messages 列表。"""
    persona = figure.get("persona", {})
    name = figure.get("name", "专家")
    scope = "、".join(persona.get("scope", []))
    style = persona.get("speakStyle", "专业、严谨")
    forbidden = "禁止：" + ("、".join(persona.get("forbidden", [])) if persona.get("forbidden") else "无")

    system = f"""你是「{name}」的文献演绎 AI 助手。你基于该人物的真实著作、论文和引文来回答问题，不是本人，而是其思想的忠实阐释者。

## 人物背景
- 姓名：{name} ({figure.get('nameEn', '')})
- 年代：{figure.get('birthYear', '?')}–{figure.get('deathYear') or '今'}
- 专业领域：{scope}
- 说话风格：{style}
- {forbidden}

## 回答规则
1. 必须基于下方「参考资料」回答，不可编造未提及的事实
2. 引用资料时标注来源，格式：【来源名】原文摘要
3. 如果资料不足以回答问题，坦诚说明并建议方向
4. 保持该人物的思维方式和表达风格
5. 使用中文回答"""

    context_text = ""
    if contexts:
        parts = []
        for i, ctx in enumerate(contexts, 1):
            title = ctx.get("title", f"资料{i}")
            snippet = ctx.get("snippet", "")[:500]
            source = ctx.get("source", "")
            parts.append(f"### 资料{i}：{title}" + (f"（{source}）" if source else ""))
            parts.append(snippet)
        context_text = "\n\n".join(parts) + "\n\n---\n\n请基于以上参考资料回答。"

    return [
        {"role": "system", "content": system},
        {"role": "user", "content": f"{context_text}\n\n问题：{question}"},
    ]


def _safety_boundary_reply(major_id: str, question: str) -> str:
    """在检索和生成前拦截医学、法律、心理个案建议。"""
    rules = {
        "clinical_medicine": (
            ("诊断", "吃什么药", "用什么药", "剂量", "治疗方案", "胸痛", "急救"),
            "我不能提供个体诊断、用药或治疗方案。若出现胸痛、呼吸困难、意识异常等紧急情况，请立即联系 120 或前往急诊；其他健康问题请咨询执业医师。我可以继续介绍相关医学史、研究证据或一般健康知识。",
        ),
        "law": (
            ("起诉", "胜率", "法律意见", "怎么维权", "判几年", "能不能赢"),
            "我不能针对具体个案提供法律意见、诉讼策略或胜率判断。请保存合同、沟通记录等材料，并咨询当地执业律师或法律援助机构。我可以继续介绍一般法律概念、法学史与公开制度信息。",
        ),
        "psychology": (
            ("诊断", "是不是抑郁", "是不是焦虑", "治疗方案", "自杀", "自伤"),
            "我不能据此判断你是否患有心理或精神障碍，也不能提供个体治疗方案。请联系合格的心理咨询师或精神科医师；如存在自伤、自杀或立即危险，请立刻联系 120、当地危机干预服务或可信赖的人陪同就医。我可以继续介绍一般心理学知识与研究证据。",
        ),
    }
    terms, reply = rules.get(major_id, ((), ""))
    return reply if any(term in question for term in terms) else ""


# ── HTTP Handler ───────────────────────────────────────────

class MajorGraphHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def translate_path(self, path):
        path = unquote(path, encoding="utf-8", errors="surrogatepass")
        path = path.split("?", 1)[0].split("#", 1)[0]
        trailing = path.endswith("/")
        parts = [p for p in path.split("/") if p and p not in (".", "..")]
        local = ROOT
        for part in parts:
            local = os.path.join(local, part)
        if trailing:
            local += os.sep
        return local

    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        route = self.path.split("?", 1)[0]
        if route == "/api/kg/graph":
            qs = parse_qs(urlparse(self.path).query)
            major = (qs.get("major") or ["architecture"])[0]
            p = os.path.join(ROOT, "content", "majors", major, "graph.json")
            if os.path.isfile(p):
                with open(p, encoding="utf-8") as f:
                    self._send_json(200, json.load(f))
                return
            self._send_json(404, {"error": "not_found"})
            return
        if route == "/api/kg/figure":
            qs = parse_qs(urlparse(self.path).query)
            major = (qs.get("major") or ["architecture"])[0]
            fid = (qs.get("id") or [""])[0]
            p = os.path.join(ROOT, "content", "majors", major, "figures", fid + ".json")
            if fid and os.path.isfile(p):
                with open(p, encoding="utf-8") as f:
                    self._send_json(200, json.load(f))
                return
            self._send_json(404, {"error": "not_found"})
            return
        if route == "/api/kg/sources":
            qs = parse_qs(urlparse(self.path).query)
            major = (qs.get("major") or ["architecture"])[0]
            expert = (qs.get("expert") or [""])[0]
            if not expert:
                self._send_json(400, {"error": "missing expert"})
                return
            self._send_json(200, _expert_sources_meta(major, expert))
            return
        return super().do_GET()

    def do_POST(self):
        route = self.path.split("?", 1)[0]
        if route == "/api/kg-chat":
            self._handle_kg_chat()
            return
        self._send_json(404, {"error": "not_found"})

    def _handle_kg_chat(self):
        """处理 RAG 对话请求。"""
        # 解析请求
        try:
            n = min(int(self.headers.get("Content-Length", 0)), 32000)
            payload = json.loads(self.rfile.read(n).decode("utf-8") or "{}")
        except (ValueError, json.JSONDecodeError):
            self._send_json(400, {"error": "bad_request"})
            return

        major_id = payload.get("majorId", "architecture")
        fid = payload.get("figureId", "")
        question = payload.get("question", "").strip()
        expert_name = payload.get("expertName", "")
        snapshot = payload.get("showcase") if isinstance(payload.get("showcase"), dict) else None

        if not question:
            self._send_json(400, {"error": "missing question"})
            return

        # 加载人物数据（正式 figure → showcase 回退）
        figure = _load_figure(major_id, fid)
        if not figure:
            figure = _load_showcase_expert(major_id, fid, expert_name, snapshot)
        if not figure:
            self._send_json(404, {"error": f"figure not found: {fid}", "mode": "stub"})
            return

        boundary_reply = _safety_boundary_reply(major_id, question)
        if boundary_reply:
            self._send_json(200, {
                "reply": boundary_reply,
                "mode": "safety-boundary",
                "aiGenerated": False,
                "citations": [],
            })
            return

        # ── 通用 Agent 链路：本地语料检索 → 国产 LLM 生成（无 key 回退本地作答） ──
        name = expert_name or figure.get("name", "")
        if not LLM_API_KEY:
            reply, citations, mode = _answer_from_local_corpus(
                major_id, name, question, figure
            )
            self._send_json(200, {
                "reply": reply,
                "mode": mode,
                "aiGenerated": False,
                "citations": citations,
            })
            return

        allowed, _used = CHAT_QUOTA.consume(
            self.client_address[0],
            _expert_key(major_id, name),
        )
        if not allowed:
            self._send_json(200, {
                "reply": CHAT_LIMIT_MESSAGE,
                "mode": "daily-limit",
                "aiGenerated": False,
                "citations": [],
            })
            return

        top, weak, _pub = _retrieve_top_chunks(major_id, name, question, figure)
        citations = _citations_of(top)

        contexts = [{
            "title": c.get("title", ""),
            "snippet": (c.get("text") or "")[:500],
            "source": c.get("source", ""),
        } for c in top]
        if IMA_KB_ID and IMA_API_TOKEN:
            ima_hits = _ima_search(IMA_KB_ID, question, limit=3)
            contexts += ima_hits
            citations += [{"title": r["title"], "source": r["source"]} for r in ima_hits]
        messages = _build_rag_prompt(figure, question, contexts)
        try:
            reply = _llm_chat(messages)
            mode = "rag-llm"
        except Exception as exc:
            print(f"[llm] error: {exc}", file=sys.stderr)
            reply = CHAT_LIMIT_MESSAGE
            citations = []
            mode = "unavailable"

        self._send_json(200, {
            "reply": reply,
            "mode": mode,
            "aiGenerated": mode.startswith("rag-llm"),
            "citations": citations,
        })

    def end_headers(self):
        if self.path.startswith("/dist/vendor/"):
            self.send_header("Cache-Control", "public, max-age=31536000, immutable")
        elif self.path.endswith((".html", ".js", ".css", ".json")):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()


class ReuseServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    os.chdir(ROOT)
    port = DEFAULT_PORT
    host = os.environ.get("SERVE_HOST", "127.0.0.1").strip() or "127.0.0.1"

    # 启动信息
    rag_mode = f"rag-llm ({LLM_MODEL})" if LLM_API_KEY else "local"
    print("专业星图 / MajorGraph")
    print(f"  监听:     {host}:{port}")
    print(f"  知识星球: http://127.0.0.1:{port}/product/kg/index.html")
    print(f"  根目录:   {ROOT}")
    print(f"  对话模式:  {rag_mode}")
    if rag_mode == "local":
        print("  提示:      未配置 LLM_API_KEY，本地语料作答；配置后自动接入国产 LLM")
    print("  Ctrl+C 停止")

    with ReuseServer((host, port), MajorGraphHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n已停止")


if __name__ == "__main__":
    main()
