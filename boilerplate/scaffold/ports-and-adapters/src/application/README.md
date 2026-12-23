# application — the use cases, one operation at a time

One file per operation of the system, start to finish: check, decide, persist through a port, tell
the world through a port. It orchestrates; it does not compute the rules — those are the domain's —
and it does not know any technology.

**Imports the domain and the ports.** Never an adapter.

A use case reads as a sequence a person could narrate: *place an order — check it is payable, reserve
it, tell the customer*. The telling is a port call. The moment a use case mentions an email, an SQL
statement or an HTTP status, something moved into the wrong layer.
