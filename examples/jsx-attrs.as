DATA result TYPE STRING.
DATA className TYPE STRING.

className = 'test-class'.

result = <div {className='test'}/>.
WRITE result.