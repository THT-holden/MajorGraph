# -*- coding: utf-8 -*-
"""Rewrite showcase.json homeCity to 国家-城市 format."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PATH = ROOT / "content" / "major_atlas" / "showcase.json"

# city fragment -> country prefix (first matching key used after split on /)
CITY_COUNTRY = {
    "亚琛": "德国",
    "拉绍德封": "瑞士",
    "北京": "中国",
    "广州": "中国",
    "费城": "美国",
    "沃金": "英国",
    "哥本哈根": "丹麦",
    "大阪": "日本",
    "巴格达": "伊拉克",
    "伦敦": "英国",
    "布达佩斯": "匈牙利",
    "盖尔斯堡": "美国",
    "密歇根": "美国",
    "鹿特丹": "荷兰",
    "波特兰": "美国",
    "赫尔辛基": "芬兰",
    "柯科迪": "英国",
    "特里尔": "德国",
    "剑桥": "英国",
    "维也纳": "奥地利",
    "加里": "美国",
    "圣蒂尼凯坦": "印度",
    "洛杉矶": "美国",
    "科斯岛": "希腊",
    "帕加马": "土耳其",
    "布鲁塞尔": "比利时",
    "多勒": "法国",
    "安大略": "加拿大",
    "佛罗伦萨": "意大利",
    "宁波": "中国",
    "加拉希尔斯": "英国",
    "巴比伦": "伊拉克",
    "斯塔吉拉": "希腊",
    "波尔多": "法国",
    "米兰": "意大利",
    "波士顿": "美国",
    "牛津": "英国",
    "巴尔的摩": "美国",
    "曲阜": "中国",
    "摩拉维亚": "捷克",
    "日内瓦": "瑞士",
    "伯林顿": "美国",
    "基亚拉瓦莱": "意大利",
    "纳沙泰尔": "瑞士",
    "奥尔沙": "白俄罗斯",
    "明斯克": "白俄罗斯",
    "纽约": "美国",
    "歙县": "中国",
    "上海": "中国",
    "曼海姆": "德国",
    "普里博尔": "捷克",
    "格林维尔": "美国",
    "萨斯奎汉纳": "美国",
    "布鲁克林": "美国",
    "特拉维夫": "以色列",
    "蒙代尔": "加拿大",
    "沃尔瑟姆斯托": "英国",
    "柏林": "德国",
    "威斯巴登": "德国",
    "冈山": "日本",
    "东京": "日本",
    "山梨": "日本",
    "芝加哥": "美国",
    "斯普林代尔": "美国",
    "克莱德班克": "英国",
    "莱奇沃思": "英国",
    "奥斯陆": "挪威",
    "苏厄德": "美国",
    "南京": "中国",
    "山东": "中国",
}


def fmt(city: str) -> str:
    if not city:
        return city
    if "-" in city and city.split("-", 1)[0] in {
        "中国", "美国", "英国", "德国", "法国", "日本", "瑞士", "丹麦", "荷兰",
        "匈牙利", "芬兰", "伊拉克", "印度", "希腊", "土耳其", "比利时", "加拿大",
        "意大利", "奥地利", "捷克", "白俄罗斯", "以色列", "挪威",
    }:
        return city
    parts = [p.strip() for p in city.replace("／", "/").split("/") if p.strip()]
    countries = []
    for p in parts:
        c = CITY_COUNTRY.get(p)
        if not c:
            for k, v in CITY_COUNTRY.items():
                if k in p:
                    c = v
                    break
        countries.append(c or "未知")
    # one country for whole string if all same
    if len(set(countries)) == 1 and countries[0] != "未知":
        return f"{countries[0]}-{city}"
    # else label each segment
    labeled = []
    for p, c in zip(parts, countries):
        labeled.append(f"{c}-{p}" if c != "未知" else p)
    return "/".join(labeled)


def main():
    data = json.loads(PATH.read_text(encoding="utf-8"))
    n = 0
    for m in data["majors"]:
        for e in m["experts"]:
            old = e.get("homeCity") or ""
            new = fmt(old)
            if new != old:
                e["homeCity"] = new
                n += 1
                print(f"{e['name']}: {old} -> {new}")
    PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"updated {n} cities")


if __name__ == "__main__":
    main()
