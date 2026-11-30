# ONMATCH Phase 4 — Requirements Clarification 001

## 1. Document Metadata & Governance Status

- **Document ID:** `ONMATCH-PH4-REQUIREMENTS-CLARIFICATION-001`
- **Version:** `0.1`
- **Status:** `APPROVED — PROJECT OWNER APPROVED`
- **Date:** `2026-11-30`
- **Author Role:** Senior Business Analyst, Software Architect & QA Lead
- **Repository / Workspace:** `chonlajit/onmatch_webiste` (`D:\onmatchweb`)
- **Clarifies:** `ONMATCH-PH4-REQUIREMENTS-DRAFT` v0.5
- **Requirements Approval Date:** `2026-11-30`
- **Requirements Baseline Commit:** `ae5f5071ed17c0d00ade6a9aff6727175bb6064d`

## 2. Purpose

This clarification document corrects outdated Phase 4.2 references in the approved Requirements v0.5 following the subsequent refinement of the Phase 4 delivery sequence.

The clarification is limited strictly to document references and governance wording. It does not change functional requirements, non-functional requirements, acceptance criteria, release classifications, decision ownership, or technical commitments.

The original approved Requirements v0.5 remains unchanged and must be retained as the authoritative baseline document.

## 3. Clarification Register

### CL-01 — NFR-001: JWT Security Approval Gate

**Original reference:** Phase 4.2 Security Architecture Sign-Off.

**Clarified wording:**

Formal DEC-12 Security Architecture Approval is required before Backend JWT authentication implementation.

**Reason:** Security architecture approval is governed by DEC-12 and must not be tied to the former Phase 4.2 planning sequence.

### CL-02 — DEC-12: JWT Security Architecture Policy

**Original reference:** Formal Phase 4.2 Security Architecture Sign-Off.

**Clarified wording:**

Formal DEC-12 Security Architecture Approval is required for JWT token storage, access/refresh expiration, refresh-token rotation and revocation, cookie strategy, CSRF, and XSS controls.

No JWT security policy is pre-approved by this clarification.

### CL-03 — Section 12: Technical Recommendations Heading

**Original heading:**

For Phase 4.2 Architecture Spec

**Clarified heading:**

For Subsequent Architecture and Technical Design

**Reason:** This is a heading clarification only. All items in Section 12 retain their original non-binding recommendation status, priority classification, and approval requirements. No recommendation becomes an approved requirement or implementation commitment through this clarification.

### CL-04 — JWT Security Design (DEC-12)

**Original reference:** Pending Phase 4.2 Security Architecture Sign-Off.

**Clarified wording:**

Final token storage, TTLs, rotation, and cookie/header rules remain pending formal DEC-12 Security Architecture Approval.

The listed JWT design remains a non-binding technical recommendation and does not constitute an approved implementation decision.

## 4. Governance and Scope Boundaries

1. This clarification does not approve DEC-12 or any other unresolved DEC item.
2. All JWT security and session policy choices remain subject to formal DEC-12 review and approval.
3. Backend JWT authentication implementation must not begin until the applicable DEC-12 security approval gate has been satisfied.
4. No functional requirement, NFR priority, release scope, acceptance criterion, or traceability mapping is changed by this document.
5. Requirements v0.5 remains the original approved baseline and must not be overwritten or silently modified.
6. This clarification becomes an approved companion document only after formal Project Owner approval.

## 5. Approval Record

- **Project Owner:** Project Owner
- **Approval Date:** 2026-11-30
- **Approval Decision:** APPROVED
- **Approved Version:** 0.1

## 6. Change Control

Any further change to the approved Requirements v0.5 baseline or this clarification must follow the applicable document revision and approval process.

This document is effective as an approved companion clarification following formal Project Owner approval on 2026-11-30.