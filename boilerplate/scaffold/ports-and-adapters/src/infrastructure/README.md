# infrastructure — wiring, and nothing else

The composition root: the one place that builds the adapters, hands them to the application, and
starts the process. Environment reading, dependency registration, the framework's bootstrap.

**May import anything**, because assembling is precisely knowing every part. That licence is also
why nothing else may live here: a rule written in this folder is a rule no test can reach without
booting the whole system.

Keep it boring. If a decision is being made here rather than merely wired, it belongs in the
application or the domain.
