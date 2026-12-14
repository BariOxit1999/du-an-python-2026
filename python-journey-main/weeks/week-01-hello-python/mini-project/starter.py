"""Mini-Project: ASCII Art Generator (Mức B — động theo tên)."""

ten = input("Nhập tên của bạn: ").strip() or "Ban"
noi_dung = f"Xin chào {ten}!"
width = len(noi_dung) + 4

print("╔" + "═" * width + "╗")
print("║" + noi_dung.center(width) + "║")
print("╚" + "═" * width + "╝")