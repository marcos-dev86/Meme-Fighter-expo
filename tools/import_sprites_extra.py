"""Importa os quadros extras: python3 tools/import_sprites_extra.py <pasta sprites-v2-extra>"""
import glob, os, re, sys
from PIL import Image
src, out = sys.argv[1], []
LETTER = {'a': 1, 'b': 2, 'c': 3, 'd': 4, 'e': 5, 'f': 6, 'e1': 5, 'f1': 6}
BODY, FEET = 200, 254  # altura do corpo e linha do chão na tela de 256 px
EFFECTS = ('ult', 'orb', 'blast')
# Quadros desenhados menores que o parado: o jogo os amplia na tela (os PNGs não mudam).
AJUSTE = {
    ('poseidon', 'guard'): 1.20, ('poseidon', 'hurt'): 1.13,
    ('dogge', 'charge'): 1.22, ('tank', 'charge'): 1.22, ('troll_face', 'charge'): 1.22, ('cara_tranquilo', 'charge'): 1.20,
}
def save(origin, target):
    """Tira a margem da tela (mantendo os pés no chão e o corpo no centro)."""
    im = Image.open(origin).convert('RGBA')
    box = im.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
    if box:
        left, top, right, bottom = box
        if os.path.basename(target).startswith(EFFECTS):
            im = im.crop(box)
        else:
            mid = im.width // 2
            half = max(mid - left, right - mid)
            floor = max(FEET, bottom)
            im = im.crop((mid - half, min(floor - BODY, top), mid + half, floor))
    im.save(target)  # qualidade original, sem redução de cores
    return im.size
def key(stem):
    if m := re.fullmatch(r'stride_(\d+)', stem): return f'walk{int(m[1]) + 1}'
    if m := re.fullmatch(r'walk(\d)_a', stem): return f'walk{m[1]}'
    if m := re.fullmatch(r'(jump|strong)_?(\d)', stem): return m[1] + m[2]
    base, letter = stem.rsplit('_', 1)
    return base if LETTER[letter] == 1 else f'{base}_{LETTER[letter]}'
for char in sorted(os.listdir(src)):
    dest = f'assets/sprites-v2/{char}/x'  # os originais ficam intactos (skins e chapéus usam)
    os.makedirs(dest, exist_ok=True)
    idle_h = save(f'{src}/{char}/idle_a.png', f'{dest}/idle.png')[1]
    rows = []
    for f in sorted(glob.glob(f'{src}/{char}/*.png')):
        k = key(os.path.basename(f)[:-4])
        w, h = save(f, f'{dest}/{k}.png')
        scale = h / idle_h * AJUSTE.get((char, re.sub(r'_\d+$', '', k)), 1)
        rows.append(f"    {k}: [require('../../../assets/sprites-v2/{char}/x/{k}.png'), {w / h:.4f}, {scale:.3f}],")
    out.append(f'  {char}: {{\n' + '\n'.join(rows) + '\n  },')
open('src/game/battle/spritesExtra.ts', 'w').write(
    '// GERADO por tools/import_sprites_extra.py: [arquivo, proporção, altura em relação ao idle].\n'
    'export const SOURCES_EXTRA: Record<string, Record<string, [number, number, number]>> = {\n' + '\n'.join(out) + '\n};\n')
print(len(out), 'personagens')
