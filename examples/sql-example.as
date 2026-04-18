DATA customers TYPE TABLE OF STRING.
DATA customer_name TYPE STRING.

INCLUDE SQLITE.

SELECT * FROM customers.
SELECT name, email FROM customers WHERE age > 25.
INSERT INTO customers VALUES ('John Doe', 'john@example.com', 30).
UPDATE customers SET email = 'newemail@example.com' WHERE name = 'John Doe'.
DELETE FROM customers WHERE age < 18.

customer_name = 'Test Customer'.
WRITE customer_name.