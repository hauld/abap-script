DATA result TYPE STRING.
DATA title TYPE STRING.
DATA className TYPE STRING.

title = 'Dynamic Title'.
className = 'my-class'.

result = <div {className={className}}><h1>{title}</h1></div>.

WRITE result.