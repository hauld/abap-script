DATA title TYPE STRING.
DATA subtitle TYPE STRING.
DATA count TYPE INT.
DATA items TYPE TABLE OF STRING.
DATA item TYPE STRING.
DATA card TYPE STRING.
DATA button TYPE STRING.
DATA list TYPE STRING.

title = 'ABAP Script Server Demo'.
subtitle = 'Full-stack ABAP with JSX'.
count = 0.
items = ['React Components', 'Native JSX Syntax', 'Live Transpilation', 'Server API'].

card = <div {className='demo-card'}>
  <h1>{title}</h1>
  <p>{subtitle}</p>
  <span>'Built with ABAP transpiler'</span>
</div>.

button = <button {onClick='handleDemo', type='button'}>
  'Click Me!'
</button>.

WRITE card.
WRITE button.

LOOP AT items INTO item
  ADD 1 TO count.
  list = <li {key={count}}>{item}</li>.
  WRITE list.
ENDLOOP

WRITE 'Demo completed successfully!'.