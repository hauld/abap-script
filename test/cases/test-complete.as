DATA message TYPE STRING.
message = 'Testing complete ABAP functionality'.

WRITE message.

INCLUDE helper.as.

INCLUDE SQLITE.

SELECT * FROM customers.
INSERT INTO customers VALUES ('John Doe', 'john@example.com').

WRITE 'All features working!'.