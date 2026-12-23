# domain — what is true whatever the technology

The rules of the business as plain types and functions: what a thing **is**, what makes it valid,
what it may do.

**Imports nothing.** No framework, no database client, no HTTP, no queue — and not even a date or
money library unless the rule genuinely needs it. If a file here has an import that leaves this
folder, either the file belongs elsewhere or the thing it needs belongs here.

What goes here reads like the business talking: *an order cannot ship before it is paid*, *a customer
with an unpaid invoice cannot place an order*, *money is rounded to the cent at the moment of billing*.

⚠️ **The leak the gate cannot see is a shape, not an import.** A domain type carrying a
database-generated id, a function taking the framework's request object, a field whose type is the
driver's row — none of those cross a folder, and each one is this layer losing its independence.
