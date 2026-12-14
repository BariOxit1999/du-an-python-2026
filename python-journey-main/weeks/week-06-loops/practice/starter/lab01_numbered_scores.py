"""Lab 01 — for + enumerate + zip strict; không cần functions."""

names = ["An", "Bình", "Chi"]
scores = [8, 9, 7]

for position, (name, score) in enumerate(zip(names, scores, strict=True), start=1):
    print(f"{position}. {name}: {score}")

total = 0
for score in scores:
    total += score

print(f"Tổng điểm: {total}")