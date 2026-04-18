DATA result TYPE STRING.
DATA title TYPE STRING.
DATA container TYPE STRING.
DATA header TYPE STRING.

title = 'Hello World'.

container = <div {className='container'}/>.
header = <h1>{title}</h1>.
result = <div><h1>{title}</h1><p>'Welcome to native JSX in ABAP!'</p></div>.

WRITE container.
WRITE header.
WRITE result.