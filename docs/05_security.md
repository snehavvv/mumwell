# 05. Security, Encryption & Privacy Architecture

## Security Implementation Summary
1. **Field-Level Encryption at Rest**: Journal entries are encrypted using per-user Fernet keys generated from high-entropy salts stored in PostgreSQL.
2. **Role-Based Access Control (RBAC)**: Enforced via FastAPI JWT Bearer authentication. Roles include `mother`, `partner_family`, `clinician`, and `admin`.
3. **Audit Logging**: Immutable audit log records created for all data mutation (`CREATE`, `UPDATE`, `DELETE`), access (`READ`), and risk predictions (`PREDICT`).
4. **Data Portability & Right to Erasure**: Full JSON data export (`GET /api/account/export`) and irreversible account deletion (`DELETE /api/account`).
