DATA customers TYPE TABLE OF STRING.

INCLUDE SQLITE.

INSERT INTO customers VALUES ('John Doe', 'john@email.com', 30).
UPDATE customers SET description = 'User profile updated' WHERE name = 'John Doe'.
SELECT * FROM customers WHERE notes = 'Customer special request'.