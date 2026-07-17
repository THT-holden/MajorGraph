"""One-off: fetch OA metadata for architecture skill pilot."""
import json
import urllib.parse
import urllib.request

QUERIES = {
    "corbusier": "Le Corbusier modern architecture urban planning",
    "liang": "Liang Sicheng Chinese architecture heritage conservation",
    "venturi": "Robert Venturi postmodern architecture complexity contradiction",
}


def search_works(query: str, per_page: int = 10) -> list:
    params = urllib.parse.urlencode(
        {
            "search": query,
            "filter": "is_oa:true",
            "per_page": per_page,
            "sort": "cited_by_count:desc",
        }
    )
    url = f"https://api.openalex.org/works?{params}"
    req = urllib.request.Request(
        url, headers={"User-Agent": "MajorGraph/1.0 (architecture-skill-pilot)"}
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.loads(resp.read())
    out = []
    for w in data.get("results") or []:
        loc = w.get("primary_location") or {}
        oa = w.get("open_access") or {}
        out.append(
            {
                "title": w.get("title"),
                "doi": w.get("doi"),
                "year": w.get("publication_year"),
                "cited_by": w.get("cited_by_count"),
                "oa_url": oa.get("oa_url")
                or loc.get("pdf_url")
                or loc.get("landing_page_url"),
                "source": (loc.get("source") or {}).get("display_name"),
            }
        )
    return out


if __name__ == "__main__":
    for key, q in QUERIES.items():
        print(f"\n=== {key} ===")
        try:
            rows = search_works(q)
            print(json.dumps(rows, ensure_ascii=False, indent=2))
        except Exception as exc:
            print(json.dumps({"error": str(exc)}))
