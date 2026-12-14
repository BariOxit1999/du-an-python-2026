"""Exercise 01: list create, read, update and delete."""

subjects = ["Toán", "Văn", "Anh"]

subjects.append("Tin học")
subjects.insert(1, "Lý")
subjects[0] = "Toán cao cấp"
subjects.remove("Văn")
popped = subjects.pop()

print(f"Sau CRUD: {subjects}")
print(f"Đã lấy (pop): {popped}")
if subjects:
    print(f"Đầu: {subjects[0]}, Cuối: {subjects[-1]}, Giữa: {subjects[1:-1]}")