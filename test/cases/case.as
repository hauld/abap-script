DATA value TYPE INT.

value = 2.
CASE value.
  WHEN 1.
    WRITE 'One'.
  WHEN 2.
    WRITE 'Two'.
  OTHERS.
    WRITE 'Other'.
ENDCASE.

value = 5.
CASE value.
  WHEN 1.
    WRITE 'One'.
  WHEN 2.
    WRITE 'Two'.
  OTHERS.
    WRITE 'Other'.
ENDCASE.