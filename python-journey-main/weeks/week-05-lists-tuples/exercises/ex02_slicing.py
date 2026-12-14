"""Exercise 02: slicing, mutability, alias and copy."""

numbers = [1, 2, 3, 4, 5, 6]

first_three: list[int] = numbers[:3]
last_three: list[int] = numbers[-3:]

alias: list[int] = numbers
copied: list[int] = numbers.copy()

alias.append(7)

# alias và numbers cùng trỏ 1 list nên cả hai đều có 7; copied là bản sao nông nên không đổi.
print(first_three, last_three, alias, copied)
print(f"numbers == alias: {numbers == alias}, cùng đối tượng: {numbers is alias}")
print(f"copied độc lập: {numbers is not copied}")