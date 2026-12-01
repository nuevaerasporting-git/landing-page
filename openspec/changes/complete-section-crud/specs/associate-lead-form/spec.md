# associate-lead-form

## ADDED Requirements

### Requirement: WhatsApp Lead Form
The membership section MUST include a WhatsApp lead form targeting hardcoded number `5493462504698` through the associate Server Action. It MUST NOT create persisted CRUD or invent contact data. The number is an accepted pending correction.

#### Scenario: Visitor submits
- GIVEN a visitor on the public membership section
- WHEN the form is submitted
- THEN a WhatsApp target using `5493462504698` is produced
- AND no database row is created for the lead

#### Scenario: Pending number recorded
- GIVEN the associate form documentation
- WHEN it is reviewed
- THEN the number is marked as pending correction
- AND no other contact number or institutional claim is added
