# Firestore Security Specifications for Meme Clicker

## 1. Data Invariants
1. **Direct Ownership**: The user document path ID (`userId`) must exactly match `request.auth.uid`. No user can read or write to another user's progress.
2. **Authentication Required**: All read and write operations require valid authentication (`request.auth != null`).
3. **Data Completeness**: Creating a new profile must supply all required fields (no shadow fields, no missing parameters).
4. **User Verification**: Email must be verified if the platform has provider verification constraints.
5. **No Admin Arbitrary Override**: The user profile must lock down critical properties to ensure realistic values, preventing client injection.

---

## 2. The "Dirty Dozen" Malicious Payloads

The following payloads represent attacker attempts to break the rules. All of them must return `PERMISSION_DENIED`.

### Case 1: Identity Spoofing (UID Mismatch)
*   **Target Path**: `/users/legit_user_abc`
*   **Attacker**: `request.auth.uid = "malicious_guy_123"`
*   **Payload**:
    ```json
    {
      "uid": "legit_user_abc",
      "email": "legit@example.com",
      "clicks": 999999,
      "reputation": 100,
      "prestigeTimes": 0,
      "upgrades": [],
      "platforms": [],
      "milestones": [],
      "memes": [],
      "lastSaved": "2026-06-02T18:12:48Z"
    }
    ```
*   **Reason for Rejection**: The document path ID (`legit_user_abc`) does not match the authenticated UID (`malicious_guy_123`).

### Case 2: Shadow Fields Injection
*   **Target Path**: `/users/user_abc`
*   **Attacker**: `request.auth.uid = "user_abc"`
*   **Payload**:
    ```json
    {
      "uid": "user_abc",
      "email": "user@gmail.com",
      "clicks": 1500,
      "reputation": 65,
      "prestigeTimes": 0,
      "upgrades": [],
      "platforms": [],
      "milestones": [],
      "memes": [],
      "lastSaved": "2026-06-02T18:12:48Z",
      "isAdmin": true
    }
    ```
*   **Reason for Rejection**: Includes an undeclared/malicious "isAdmin" field.

### Case 3: Missing Required Fields
*   **Target Path**: `/users/user_abc`
*   **Attacker**: `request.auth.uid = "user_abc"`
*   **Payload**:
    ```json
    {
      "uid": "user_abc",
      "clicks": 9999,
      "lastSaved": "2026-06-02T18:12:48Z"
    }
    ```
*   **Reason for Rejection**: Fails schema validation due to missing fields.

### Case 4: Value Poisoning (Reputation > 100)
*   **Target Path**: `/users/user_abc`
*   **Attacker**: `request.auth.uid = "user_abc"`
*   **Payload**:
    ```json
    {
      "uid": "user_abc",
      "email": "user@gmail.com",
      "clicks": 1500,
      "reputation": 9999,
      "prestigeTimes": 0,
      "upgrades": [],
      "platforms": [],
      "milestones": [],
      "memes": [],
      "lastSaved": "2026-06-02T18:12:48Z"
    }
    ```
*   **Reason for Rejection**: Reputation value overflows maximum allowed range.

### Case 5: Value Poisoning (Negative Clicks)
*   **Target Path**: `/users/user_abc`
*   **Attacker**: `request.auth.uid = "user_abc"`
*   **Payload**:
    ```json
    {
      "uid": "user_abc",
      "email": "user@gmail.com",
      "clicks": -50,
      "reputation": 50,
      "prestigeTimes": 0,
      "upgrades": [],
      "platforms": [],
      "milestones": [],
      "memes": [],
      "lastSaved": "2026-06-02T18:12:48Z"
    }
    ```
*   **Reason for Rejection**: Negative clicks value is prohibited.

### Case 6: Spoofed LastSaved Timestamp (Non-String Type)
*   **Target Path**: `/users/user_abc`
*   **Payload**: `lastSaved` is sent as a raw integer `123456789`.
*   **Reason for Rejection**: `lastSaved` must be a string format.

### Case 7: PII Exposure (Broad Read Attempt)
*   **Target Path**: `/users/other_user_xyz`
*   **Attacker**: `request.auth.uid = "user_abc"`
*   **Action**: `read`
*   **Reason for Rejection**: Cannot read other users' profile documents containing identity info.

### Case 8: ID Poisoning (Malicious Path ID)
*   **Target Path**: `/users/user!..xyz&&%*`
*   **Reason for Rejection**: Document path does not match standard character identifiers validation.

### Case 9: Unauthenticated Writes
*   **Target Path**: `/users/user_abc`
*   **Attacker**: `request.auth = null`
*   **Action**: `write`
*   **Reason for Rejection**: Unauthenticated request.

### Case 10: Bypass Email Verification
*   **Target Path**: `/users/user_abc`
*   **Attacker**: `request.auth.token.email_verified = false` (when verification is strictly enforced)
*   **Action**: `write`
*   **Reason for Rejection**: Email is not verified.

### Case 11: Attempting to modify immutable `uid` on update
*   **Attacker**: `user_abc` logs in
*   **Current Doc**: `uid: "user_abc"`
*   **Payload**: `uid: "hijacked_user"`
*   **Reason for Rejection**: Immutable fields cannot be modified during updates.

### Case 12: Invalid list size in arrays
*   **Attacker**: Sends oversized payload with 10k items inside `upgrades` to perform denial of wallet.
*   **Reason for Rejection**: Array fields must be capped at standard boundaries.

---

## 3. Test Runner Outline (`firestore.rules.test.ts`)

```typescript
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";

describe("Meme Clicker Firestore Security Rules", () => {
  let testEnv;

  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: "bold-bivouac-55xj8",
      firestore: {
        rules: require("fs").readFileSync("firestore.rules", "utf8"),
      }
    });
  });

  after(async () => {
    await testEnv.cleanup();
  });

  it("Case 1: Blocks Identity Spoofing", async () => {
    const context = testEnv.authenticatedContext("malicious_guy_123");
    const db = context.firestore();
    const docRef = db.collection("users").doc("legit_user_abc");
    await assertFails(docRef.set({
      uid: "legit_user_abc",
      email: "legit@example.com",
      clicks: 999999,
      reputation: 100,
      prestigeTimes: 0,
      upgrades: [],
      platforms: [],
      milestones: [],
      memes: [],
      lastSaved: new Date().toISOString()
    }));
  });

  it("Case 7: Prevent other users reading profile data", async () => {
    const context = testEnv.authenticatedContext("user_abc");
    const db = context.firestore();
    const docRef = db.collection("users").doc("other_user_xyz");
    await assertFails(docRef.get());
  });

  it("Case 9: Prevent unauthenticated users writing data", async () => {
    const context = testEnv.unauthenticatedContext();
    const db = context.firestore();
    const docRef = db.collection("users").doc("user_abc");
    await assertFails(docRef.set({
      uid: "user_abc",
      email: "user@example.com"
    }));
  });
});
```
