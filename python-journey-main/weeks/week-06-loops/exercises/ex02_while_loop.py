"""Exercise 02: while, break and continue."""

remaining = 5

while remaining > 0:
    print(f"Còn: {remaining}")
    remaining -= 1

selected: list[int] = []
for number in range(1, 11):
    if number > 8:
        break
    if number % 3 == 0:
        continue
    selected.append(number)

print(f"Đã chọn: {selected}")
print(remaining)