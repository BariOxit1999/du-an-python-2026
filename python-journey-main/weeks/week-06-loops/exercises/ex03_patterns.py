"""Exercise 03: readable list comprehensions."""

numbers = range(1, 11)

squares: list[int] = [n ** 2 for n in numbers]
even_numbers: list[int] = [n for n in numbers if n % 2 == 0]

even_loop: list[int] = []
for n in numbers:
    if n % 2 == 0:
        even_loop.append(n)

assert even_numbers == even_loop
print(squares, even_numbers)