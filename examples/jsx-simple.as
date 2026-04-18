DATA greeting TYPE STRING.
DATA element TYPE STRING.

greeting = 'Hello React World!'.

element = <div>
  <h1>{greeting}</h1>
  <p>'Welcome to ABAP with native JSX!'</p>
</div>.

WRITE greeting.
WRITE element.