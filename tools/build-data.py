"""Собирает raw/*.json (данные, снятые с ispace.uz 3 декабря 2026) в js/data/raw.js."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
data = {}
for f in sorted((root / "raw").glob("*.json")):
    if f.name in ("bg.json", "fit.json"):
        continue
    data.update(json.loads(f.read_text(encoding="utf-8")))
# масштаб и сдвиг, чтобы предмет занимал ~74% кадра и стоял по центру
fit = {}
for k, (x0, y0, x1, y1) in ((k, v) for k, v in json.loads((root / "raw/fit.json").read_text(encoding="utf-8")).items() if not k.startswith("__")):
    big = max(x1 - x0, y1 - y0)
    s = min(max(0.74 / big, 0.75), 1.35)
    fit[k] = [round(s, 3), round((0.5 - (x0 + x1) / 2) * 100, 1), round((0.5 - (y0 + y1) / 2) * 100, 1)]
bg = {k: ("#000000" if v == "k" else v) for k, v in json.loads((root / "raw/bg.json").read_text(encoding="utf-8")).items() if not k.startswith("__")}
out = ("/* Сгенерировано tools/build-data.py из raw/*.json — данные ispace.uz на 3 декабря 2026 г.\n"
       "   k — варианты конфигурации; c — цвета [название, HEX, фото]; m — матрица [цена, старая цена, наличие]\n"
       "   по цветам × конфигурациям (наличие: 1 — в наличии, 2 — предзаказ, 0 — нет в наличии); x — аксессуары; s — характеристики. */\n"
       "export default " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
       "/* Фото галереи с непрозрачным тёмным или цветным фоном: путь → цвет фона */\n"
       "export const BG = " + json.dumps(bg, separators=(",", ":")) + ";\n"
       "/* Нормализация главных фото: путь → [масштаб, сдвиг X %, сдвиг Y %] */\n"
       "export const FIT = " + json.dumps(fit, separators=(",", ":")) + ";\n")
(root / "js/data/raw.js").write_text(out, encoding="utf-8")
print(len(data), "товаров,", len(out)//1024, "КБ")
