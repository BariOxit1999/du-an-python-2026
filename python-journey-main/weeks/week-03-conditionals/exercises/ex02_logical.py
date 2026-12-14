"""
Bài tập 02: Toán tử logic
==============================
Mục tiêu: Kết hợp and, or, not trong điều kiện
"""

# TODO 1: Kiểm tra đủ điều kiện lái xe
tuoi = int(input("Tuổi: ").strip())
co_bang_lai = input("Có bằng lái? (y/n): ").strip().lower() == "y"
khong_say = input("Tỉnh táo? (y/n): ").strip().lower() == "y"

du_dieu_kien = tuoi >= 18 and co_bang_lai and khong_say
if du_dieu_kien:
    print("Đủ điều kiện lái xe")
else:
    print("Không đủ điều kiện lái xe")


# TODO 2: Phân loại tam giác
a = float(input("Cạnh a: ").strip())
b = float(input("Cạnh b: ").strip())
c = float(input("Cạnh c: ").strip())

if min(a, b, c) <= 0 or a + b <= c or a + c <= b or b + c <= a:
    print("Tam giác không hợp lệ")
elif a == b == c:
    print("Tam giác đều")
elif a == b or b == c or a == c:
    print("Tam giác cân")
else:
    print("Tam giác thường")


# TODO 3: Kiểm tra mật khẩu mạnh
pw = input("Mật khẩu: ")
du_do_dai = len(pw) >= 8
co_chu_hoa = any(ch.isupper() for ch in pw)
co_chu_thuong = any(ch.islower() for ch in pw)
co_chu_so = any(ch.isdigit() for ch in pw)

if du_do_dai and co_chu_hoa and co_chu_thuong and co_chu_so:
    print("Mật khẩu mạnh")
else:
    print("Mật khẩu yếu")


# TODO 4 (Thử thách): FizzBuzz
def fizzbuzz(n: int) -> str:
    if n % 15 == 0:
        return "FizzBuzz"
    elif n % 3 == 0:
        return "Fizz"
    elif n % 5 == 0:
        return "Buzz"
    return str(n)