# Forms and input

"WCAG" is <https://www.w3.org/TR/WCAG22/>. A **Required** item left broken means the change is not done;
departing from a **Default** one is said, with the reason.

## Required

- **An error is explained in words**, tied to its field (`aria-invalid`, `aria-describedby`):
  "Something is missing after the @, such as .com" (WCAG 3.3.1).
- **A failed submission keeps what was typed**, and one click sends once.

## Weighs the most

- **The system does what it can work out:** a postcode fills the street, a known value is not asked
  again. The filled field stays editable, and a failed lookup leaves it usable by hand.
- **Accept untidy input when the meaning is certain** (spaces and punctuation in a phone number),
  and show it formatted. An ambiguous value, such as money or a date in an unknown format, is asked
  about, not guessed. The server validates it all the same.

## Default

- An error message stays until it is dealt with; a passing notice pauses while the pointer or focus
  is on it.
- A password's requirements show while it is typed. Length and a blocklist of known passwords, not
  required symbols or digits: NIST SP 800-63B forbids composition rules and asks for 15 characters
  when the password is the only factor (<https://pages.nist.gov/800-63-4/sp800-63b.html>).
