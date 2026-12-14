# Статична фактура паперу (зерно + волокна) для стилю paper. Генерується один раз.
# Запуск: python3 scripts/make-textures.py  → public/textures/paper-grain.png
import numpy as np, cv2
rng = np.random.default_rng(5)
H, W = 1920, 1080
grain = rng.normal(0, 1, (H, W)).astype(np.float32)
grain = cv2.GaussianBlur(grain, (0, 0), 0.8)
fib = rng.normal(0, 1, (H // 4, W // 4)).astype(np.float32)
fib = cv2.GaussianBlur(fib, (0, 0), sigmaX=6, sigmaY=0.8)  # горизонтальні волокна
fib = cv2.resize(fib, (W, H), interpolation=cv2.INTER_CUBIC)
n = 0.8 * grain / grain.std() + 0.5 * fib / fib.std()
alpha = np.clip(n * 7 + 9, 0, 30).astype(np.uint8)  # легке затемнення, до ~12%
rgba = np.dstack([np.full((H, W), 70, np.uint8), np.full((H, W), 85, np.uint8), np.full((H, W), 95, np.uint8), alpha])
cv2.imwrite('public/textures/paper-grain.png', rgba)
print('✓ public/textures/paper-grain.png')
