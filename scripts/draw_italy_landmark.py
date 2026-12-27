"""Draw the Leaning Tower of Pisa as source artwork for vectorize_landmarks.py.

Run this, then: python scripts/vectorize_landmarks.py italy
"""
import numpy as np
from PIL import Image

SCALE = 2  # supersampling
WIDTH, HEIGHT = 760, 1500
LEAN = np.radians(4.6)
RADIUS = 190.0
BASE_X, BASE_Y = 320.0, 1440.0

ys, xs = np.mgrid[0:HEIGHT * SCALE, 0:WIDTH * SCALE] / SCALE
dx, dy = xs - BASE_X, BASE_Y - ys
across = dx * np.cos(LEAN) - dy * np.sin(LEAN)
up = dx * np.sin(LEAN) + dy * np.cos(LEAN)

tone = np.zeros(xs.shape)
alpha = np.zeros(xs.shape, bool)


def ring(radius):
    """Angle, facing and perspective-corrected height on a cylinder seen from the ground."""
    u = across / radius
    inside = np.abs(u) < 1
    theta = np.arcsin(np.clip(u, -1, 1))
    facing = np.cos(theta)
    return inside, theta, facing, up - (up / HEIGHT) * 34 * facing * radius / RADIUS


def light(theta):
    return .35 + .65 * np.clip(np.cos(theta + .55), 0, 1)


def paint(mask, value):
    tone[mask] = np.broadcast_to(value, mask.shape)[mask]
    alpha[mask] = True


def band(radius, low, high, value):
    inside, theta, _, height = ring(radius)
    paint(inside & (height >= low) & (height < high), value * light(theta))


def arcade(radius, low, high, count, open_gallery, column=.17):
    inside, theta, _, height = ring(radius)
    lit = light(theta)
    wall = inside & (height >= low) & (height < high)
    paint(wall, .9 * lit)
    step = np.pi / count
    offset = (theta / step + .5) % 1 - .5  # 0 = middle of an arch
    width = step * radius
    half = .5 - column / 2
    spring = high - 16 - half * width
    rise = np.maximum(height - spring, 0) / width
    opening = wall & (height > low + 9) & (offset ** 2 + rise ** 2 < half ** 2)
    if open_gallery:
        # Shadowed gallery, brighter towards the floor and on the lit side of each bay.
        depth = (height - low) / (high - low)
        paint(opening, (.34 - .2 * depth + .1 * (offset > .12)) * (.5 + .5 * lit))
    else:
        paint(opening, .7 * lit)
        paint(opening & (offset < -half + .1), .42 * lit)
        diamond = np.abs(offset) * width + np.abs(height - spring + 4)
        paint(opening & (diamond < 13), .4 * lit)
        paint(opening & (diamond < 7), .85 * lit)
    # Column capitals and bases.
    pillar = wall & (np.abs(offset) > half - .05)
    paint(pillar & (np.abs(height - spring) < 4), 1.0 * lit)
    paint(pillar & (height < low + 14), .75 * lit)


def cornice(radius, base):
    band(radius + 3, base - 7, base, .45)
    band(radius + 10, base, base + 8, 1.0)
    band(radius + 6, base + 8, base + 13, .7)


# Stepped plinth.
band(RADIUS + 34, -6, 14, .7)
band(RADIUS + 22, 14, 28, .95)
band(RADIUS + 10, 28, 42, .75)

arcade(RADIUS, 42, 290, 8, False, .2)
# Doorway in the middle bay.
inside, theta, _, height = ring(RADIUS)
door = inside & (np.abs(theta) < .13) & (height > 42) & (height < 170)
paint(door, .2)
paint(inside & (np.abs(theta) < .17) & (height >= 170) & (height < 182), 1.0)
cornice(RADIUS, 290)

level = 303
for _ in range(6):
    arcade(RADIUS - 4, level, level + 131, 15, True)
    cornice(RADIUS - 4, level + 131)
    level += 144

# Belfry, set back from the galleries below it.
belfry = RADIUS - 48
band(belfry + 6, level, level + 14, .75)
arcade(belfry, level + 14, level + 158, 6, True, .34)
cornice(belfry, level + 158)
band(belfry - 6, level + 171, level + 182, .8)

low, high = np.array([58, 46, 66]), np.array([246, 238, 226])
rgb = low + (high - low) * np.clip(tone, 0, 1)[..., None]
rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)
image = Image.fromarray(rgba, 'RGBA').resize((WIDTH, HEIGHT), Image.LANCZOS)
image = image.crop(image.getbbox())
image.save('public/assets/landmarks/italy.png', optimize=True)
print('public/assets/landmarks/italy.png', image.size)
