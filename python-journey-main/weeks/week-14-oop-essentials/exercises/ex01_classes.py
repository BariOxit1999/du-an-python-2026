"""Bài 1: tự hoàn thành class Progress."""


class Progress:
    """Quản lý completed/total và tính tỷ lệ phần trăm."""

    def __init__(self, completed: int, total: int) -> None:
        if type(total) is not int or total <= 0:
            raise ValueError("total phải là số nguyên dương")
        if type(completed) is not int or not (0 <= completed <= total):
            raise ValueError("completed phải nằm trong [0, total]")
        self.completed = completed
        self.total = total

    def percentage(self) -> float:
        return (self.completed / self.total) * 100

    def __str__(self) -> str:
        return f"Progress: {self.completed}/{self.total} ({self.percentage():.0f}%)"