<callout icon="" color="blue_bg">
<b>In one line.</b> Most SQL rounds use about ten patterns: joins, grouping, finding what is missing, the nth highest, top per group and running totals.
</callout>

## The order in which SQL runs

You write `SELECT` first, but it runs late:

`FROM` and `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → window functions → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`

This explains two rules:

- You cannot use a `SELECT` alias in `WHERE`. It does not exist yet.
- `WHERE` filters rows, `HAVING` filters groups.

## The tables for all examples

`employee(id, name, salary, dept_id, manager_id)` and `department(id, name)`.

## 1. Joins

| Join | Keeps |
| --- | --- |
| INNER | Only rows that match on both sides |
| LEFT | All left rows, with NULL where nothing matches |
| RIGHT | All right rows |
| FULL | All rows from both |
| CROSS | Every pair |
| SELF | A table joined with itself |

## 2. Find what is missing

Departments without employees:

```sql
SELECT d.name
FROM department d
LEFT JOIN employee e ON e.dept_id = d.id
WHERE e.id IS NULL;
```

Or with `NOT EXISTS`, which reads almost like English:

```sql
SELECT d.name
FROM department d
WHERE NOT EXISTS (
  SELECT 1 FROM employee e WHERE e.dept_id = d.id
);
```

<b>Trap</b>: `NOT IN` with a list that contains a NULL returns <b>no rows at all</b>. Use `NOT EXISTS`.

## 3. Second highest salary

```sql
SELECT MAX(salary) AS second_highest
FROM employee
WHERE salary < (SELECT MAX(salary) FROM employee);
```

## 4. Nth highest salary

```sql
SELECT DISTINCT salary
FROM (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS r
  FROM employee
) t
WHERE r = 3;
```

| Salaries | ROW_NUMBER | RANK | DENSE_RANK |
| --- | --- | --- | --- |
| 90 | 1 | 1 | 1 |
| 80 | 2 | 2 | 2 |
| 80 | 3 | 2 | 2 |
| 70 | 4 | 4 | 3 |

`RANK` leaves a hole after equal values. `DENSE_RANK` does not. For "third highest salary" you want `DENSE_RANK`.

## 5. Top 3 in each department

```sql
SELECT dept_id, name, salary
FROM (
  SELECT e.*, DENSE_RANK() OVER (
    PARTITION BY dept_id ORDER BY salary DESC
  ) AS r
  FROM employee e
) t
WHERE r <= 3;
```

`PARTITION BY` is like `GROUP BY`, but it keeps all rows.

## 6. More than their manager

```sql
SELECT e.name
FROM employee e
JOIN employee m ON m.id = e.manager_id
WHERE e.salary > m.salary;
```

## 7. Find duplicates, then delete them

```sql
SELECT email, COUNT(*)
FROM users
GROUP BY email
HAVING COUNT(*) > 1;
```

Keep the smallest id of each (this form is for PostgreSQL):

```sql
DELETE FROM users u
USING users k
WHERE u.email = k.email
  AND u.id > k.id;
```

## 8. Running total

```sql
SELECT day, amount,
       SUM(amount) OVER (ORDER BY day) AS total_so_far
FROM sales;
```

## 9. Compare with the row before

```sql
SELECT day, amount,
       amount - LAG(amount) OVER (ORDER BY day) AS change
FROM sales;
```

## 10. Customers who bought every product

```sql
SELECT customer_id
FROM purchase
GROUP BY customer_id
HAVING COUNT(DISTINCT product_id) = (SELECT COUNT(*) FROM product);
```

## 11. Rows in a line: three days without a break

Give each row a number. If the days are in a line, `day - number` stays the same.

```sql
SELECT user_id, MIN(day) AS start_day, COUNT(*) AS days
FROM (
  SELECT user_id, day,
         day - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day))::int AS grp
  FROM login
) t
GROUP BY user_id, grp
HAVING COUNT(*) >= 3;
```

This is PostgreSQL syntax, with one row per user and day. The pattern is called <b>gaps and islands</b>.

## NULL is not a value

- `NULL = NULL` is not true. It is unknown. Use `IS NULL`.
- `COUNT(*)` counts rows. `COUNT(column)` skips NULLs.
- `AVG` skips NULLs too. To count them as 0, use `AVG(COALESCE(x, 0))`.
- `WHERE status <> 'paid'` does not return rows where status is NULL.

## A LEFT JOIN that is not one

```sql
-- wrong: loses departments without employees
SELECT d.name, e.name
FROM department d
LEFT JOIN employee e ON e.dept_id = d.id
WHERE e.salary > 50000;

-- right: the filter belongs to the join
SELECT d.name, e.name
FROM department d
LEFT JOIN employee e ON e.dept_id = d.id AND e.salary > 50000;
```

## UNION or UNION ALL

`UNION` removes duplicates, so it must do extra work. `UNION ALL` keeps everything and is faster. Use `UNION ALL` unless you need the duplicates removed.

## How to work in the interview

1. Repeat the question. Ask about ties, NULLs and empty results.
2. Say which tables and which join.
3. Write a small example with 3 or 4 rows and check by hand.
4. At the end, say which index would help.

## Interview questions

<details>
<summary>What is the difference between WHERE and HAVING?</summary>

WHERE filters rows before grouping. HAVING filters groups after grouping, so it can use COUNT or SUM.
</details>

<details>
<summary>RANK, DENSE_RANK or ROW_NUMBER?</summary>

ROW_NUMBER gives each row its own number, even with equal values. RANK gives equal rows the same number and then leaves a hole. DENSE_RANK leaves no hole.
</details>

<details>
<summary>What is a correlated subquery?</summary>

A subquery that uses a column of the outer query, so logically it runs for each outer row. It is often clearer with EXISTS, or faster as a join or a window function.
</details>

<details>
<summary>View or materialized view?</summary>

A view is a saved query and runs each time. A materialized view stores the result, so it is fast to read but must be refreshed.
</details>

## Cheat card

| Question | Pattern |
| --- | --- |
| Without any X | LEFT JOIN + IS NULL, or NOT EXISTS |
| Nth highest | DENSE_RANK |
| Top n per group | PARTITION BY |
| Duplicates | GROUP BY + HAVING COUNT > 1 |
| Compare with the row before | LAG |
| Days in a line | Date minus ROW_NUMBER |
