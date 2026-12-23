# ports — what the application needs the world to do

Interfaces only. Each one is named for **what the application wants**, never for the technology that
will satisfy it: `OrderRepository`, `PaymentGateway`, `NotificationSender`.

**Imports the domain**, because the signatures speak in domain types.

⚠️ **A port named after its adapter is a port that leaked.** `PostgresOrderRepository` as the
*interface* means the application now knows a Postgres exists. The interface is `OrderRepository`;
the adapter is the one carrying the technology's name.

A port is defined by the need that exists before any provider is chosen. If you cannot name it
without naming a product, the use case is not yet understood.
