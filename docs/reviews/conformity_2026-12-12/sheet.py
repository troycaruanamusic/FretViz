# Contact sheet for review: python3 sheet.py out.png scale height file1 file2 ...
import sys
from PIL import Image
out, sc, H = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
ims = []
for f in sys.argv[4:]:
    a = Image.open(f); a = a.resize((int(a.width * sc), int(a.height * sc))); ims.append(a.crop((0, 0, a.width, min(a.height, H))))
W = sum(i.width for i in ims) + 10 * (len(ims) - 1); Hh = max(i.height for i in ims)
c = Image.new('RGB', (W, Hh), '#777'); x = 0
for i in ims: c.paste(i, (x, 0)); x += i.width + 10
c.save(out); print(c.size)
