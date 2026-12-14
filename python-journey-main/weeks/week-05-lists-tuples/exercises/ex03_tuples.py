"""Exercise 03: tuple, packing and unpacking."""

coordinate = (3, 7)

x, y = coordinate

profile: tuple[str, int, str] = ("An", 20, "Python")
name, age, topic = profile

left = "A"
right = "B"
left, right = right, left

print(x, y, profile, left, right)
print(f"Học viên: {name}, {age} tuổi, chủ đề: {topic}")