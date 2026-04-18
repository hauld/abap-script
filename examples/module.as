DATA global_counter TYPE INT.

global_counter = 0.

FORM increment_counter.
  ADD 1 TO global_counter.
ENDFORM.

FORM get_counter.
  WRITE global_counter.
ENDFORM.

PERFORM increment_counter.
PERFORM increment_counter.
PERFORM get_counter.