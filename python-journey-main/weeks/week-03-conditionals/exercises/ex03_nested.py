"""
Bài tập 03: Điều kiện lồng nhau
====================================
Mục tiêu: Xử lý logic phức tạp với if lồng nhau và guard clause
"""

# TODO 1: ATM rút tiền
so_du = float(input("Số dư hiện tại: ").strip())
so_tien_rut = float(input("Số tiền muốn rút: ").strip())

if so_tien_rut <= 0:
    print("Số tiền không hợp lệ")
elif so_tien_rut > so_du:
    print("Không đủ số dư")
elif so_tien_rut % 50_000 != 0:
    print("Số tiền rút cần là bội số 50,000")
else:
    print("Được phép rút")


# TODO 2: Xếp loại BMI
chieu_cao = float(input("Chiều cao (m): ").strip())
can_nang = float(input("Cân nặng (kg): ").strip())
bmi = can_nang / (chieu_cao ** 2)

if bmi < 18.5:
    print(f"BMI = {bmi:.1f} -> Thiếu cân: nên bổ sung dinh dưỡng để tăng cân.")
elif bmi < 25:
    print(f"BMI = {bmi:.1f} -> Bình thường: giữ vững chế độ sinh hoạt hiện tại!")
elif bmi < 30:
    print(f"BMI = {bmi:.1f} -> Thừa cân: nên điều chỉnh khẩu phần và tập thể dục.")
else:
    print(f"BMI = {bmi:.1f} -> Béo phì: khuyến nghị gặp bác sĩ để được tư vấn.")


# TODO 3: Máy bán vé xem phim
loai_ve = input("Loại vé (thuong/vip): ").strip().lower()
ngay = input("Ngày (thuong/cuoi_tuan): ").strip().lower()
tuoi_khach = int(input("Tuổi: ").strip())

gia_ve = 120_000 if loai_ve == "vip" else 80_000
if ngay == "cuoi_tuan":
    gia_ve *= 1.3

if tuoi_khach < 12 or tuoi_khach >= 65:
    gia_ve *= 0.5
elif 18 <= tuoi_khach <= 25:
    gia_ve *= 0.8

gia_cuoi = int(round(gia_ve))
print(f"Giá vé cuối cùng: {gia_cuoi:,} VND")