"""
Bài tập 01: if/elif/else cơ bản
====================================
Mục tiêu: Viết câu lệnh điều kiện đúng cú pháp
"""

# TODO 1: Nhập tuổi, in ra nhóm tuổi
tuoi = int(input("Nhập tuổi: ").strip())
if tuoi < 13:
    nhom_tuoi = "Thiếu nhi"
elif tuoi < 18:
    nhom_tuoi = "Thiếu niên"
elif tuoi < 65:
    nhom_tuoi = "Người lớn"
else:
    nhom_tuoi = "Người cao tuổi"
print(f"Nhóm tuổi: {nhom_tuoi}")


# TODO 2: Nhập điểm (0-10), xếp loại
diem = float(input("Nhập điểm (0-10): ").strip())
if diem < 0 or diem > 10:
    xep_loai = "Không hợp lệ"
elif diem >= 9:
    xep_loai = "Xuất sắc"
elif diem >= 8:
    xep_loai = "Giỏi"
elif diem >= 6.5:
    xep_loai = "Khá"
elif diem >= 5:
    xep_loai = "Trung bình"
else:
    xep_loai = "Yếu"
print(f"Xếp loại: {xep_loai}")


# TODO 3: Nhập năm, kiểm tra năm nhuận
nam = int(input("Nhập năm: ").strip())
if (nam % 4 == 0 and nam % 100 != 0) or (nam % 400 == 0):
    print(f"Năm {nam} là năm nhuận")
else:
    print(f"Năm {nam} không phải năm nhuận")


# TODO 4 (Thử thách): Tìm số lớn nhất trong 3 số KHÔNG dùng max()
def tim_so_lon_nhat(a: float, b: float, c: float) -> float:
    if a >= b and a >= c:
        return a
    elif b >= a and b >= c:
        return b
    else:
        return c