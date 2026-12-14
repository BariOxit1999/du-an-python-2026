"""Bài 4: tạo lớp DienThoai, hai đối tượng và hiển thị thông tin."""


class DienThoai:
    def __init__(
        self,
        ma_may: str,
        ten_may: str,
        hang_san_xuat: str,
        dung_luong_pin: int,
        gia_ban: int,
    ) -> None:
        if not isinstance(ma_may, str) or not ma_may.strip():
            raise ValueError("Mã máy không được rỗng")
        if not isinstance(ten_may, str) or not ten_may.strip():
            raise ValueError("Tên máy không được rỗng")
        if not isinstance(hang_san_xuat, str) or not hang_san_xuat.strip():
            raise ValueError("Hãng sản xuất không được rỗng")
        if type(dung_luong_pin) is not int or dung_luong_pin <= 0:
            raise ValueError("Dung lượng pin phải > 0")
        if type(gia_ban) is not int or gia_ban < 0:
            raise ValueError("Giá bán phải >= 0")

        self.ma_may = ma_may.strip()
        self.ten_may = ten_may.strip()
        self.hang_san_xuat = hang_san_xuat.strip()
        self.dung_luong_pin = dung_luong_pin
        self.gia_ban = gia_ban

    def thongtindienthoai(self) -> str:
        return (
            f"Mã máy: {self.ma_may} | Tên: {self.ten_may} | "
            f"Hãng: {self.hang_san_xuat} | Pin: {self.dung_luong_pin} mAh | "
            f"Giá: {self.gia_ban} VND"
        )


if __name__ == "__main__":
    dt01 = DienThoai("DT01", "iPhone 15 Pro", "Apple", 3274, 28_990_000)
    dt02 = DienThoai("DT02", "Galaxy S24", "Samsung", 4000, 22_990_000)
    print(dt01.thongtindienthoai())
    print(dt02.thongtindienthoai())