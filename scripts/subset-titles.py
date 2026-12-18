"""Regenerate the small, fixed UI face after npm ci (pip install 'fonttools[woff]')."""
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
package = root / "node_modules/lxgw-wenkai-webfont"
dest = root / "public/fonts"
dest.mkdir(exist_ok=True)
chars = set(map(ord, (
    "模拟器阅读器故事的第一页我的书架阅读准备AI 接口管理进度同步更换封面"
    "新建对局选择模拟器开局角色设定阅读皮肤游玩指南阅读偏好导入角色写入规则原文 / 精简卡"
    "继续写下我的行动回合目录阅读外观"
)))
glyphs, metrics, cmap = {}, {}, {}
for path in sorted((package / "files").glob("lxgwwenkai-bold-*.woff2")):
    font = TTFont(path)
    source = font.getBestCmap()
    selected = {code: source[code] for code in chars.intersection(source)}
    if not selected:
        continue
    cmap.update(selected)
    for name in [".notdef", *selected.values()]:
        glyph = font["glyf"][name]
        assert not glyph.isComposite(), name
        glyphs[name] = glyph
        metrics[name] = font["hmtx"][name]

assert chars == cmap.keys(), chars - cmap.keys()
builder = FontBuilder(font["head"].unitsPerEm, isTTF=True)
builder.setupGlyphOrder([".notdef", *sorted(set(cmap.values()))])
builder.setupCharacterMap(cmap)
builder.setupGlyf(glyphs)
builder.setupHorizontalMetrics(metrics)
builder.setupHorizontalHeader(ascent=font["hhea"].ascent, descent=font["hhea"].descent)
copyright_text = font["name"].getDebugName(0)
builder.setupNameTable({
    "familyName": "Reader Titles", "styleName": "Bold", "copyright": copyright_text,
    "fullName": "Reader Titles Bold", "psName": "ReaderTitles-Bold",
    "licenseDescription": "SIL Open Font License 1.1",
})
builder.setupOS2(usWeightClass=700, **{
    key: getattr(font["OS/2"], key) for key in
    ["sTypoAscender", "sTypoDescender", "sTypoLineGap", "usWinAscent", "usWinDescent"]
})
builder.setupPost()
builder.font.flavor = "woff2"
builder.font.recalcTimestamp = False
builder.font["head"].created = builder.font["head"].modified = font["head"].modified
builder.save(dest / "reader-titles.woff2")
(dest / "OFL.txt").write_text(copyright_text.replace("\r", "") + "\n\n" + (package / "OFL.txt").read_text())
