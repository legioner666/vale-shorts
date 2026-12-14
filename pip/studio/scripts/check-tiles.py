# Шукає зламані кадри: картинка повторюється плитками (самоподібність по вертикалі).
# Запуск: python3 scripts/check-tiles.py output/файл.mp4   → код виходу 1, якщо є зламані кадри
import sys, cv2, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); bad = []; i = 0
while True:
    ok, f = cap.read()
    if not ok: break
    g = cv2.cvtColor(cv2.resize(f, (270, 480), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.int16)
    best = min(np.mean(np.abs(g[0:480 - s] - g[s:480])) for s in range(40, 240))
    if best < 1.5: bad.append(i)
    i += 1
if bad:
    print(f"✗ зламані кадри «плитками»: {len(bad)} з {i}: {bad[:40]}")
    sys.exit(1)
print(f"✓ усі {i} кадрів цілі (без плиток)")
