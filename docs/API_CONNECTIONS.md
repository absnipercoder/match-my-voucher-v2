# Dynamic API Connections - MatchMyVoucher

## ✅ **All Dynamic APIs Are Connected**

### **1. Lookup Data APIs** (`use-lookup-data.ts`)
Provides dynamic dropdown/select options from database tables.

**Tables:**
- `states` - US States
- `boroughs` - NYC Boroughs
- `voucher_types` - Housing voucher types
- `move_reasons` - Reasons for moving
- `languages` - Spoken languages

**Used In:**
- ✅ `housing-profile-form.tsx` - Borough, Voucher Type, Move Reasons, Languages
- ✅ `agent-profile-form.tsx` - States, Boroughs, Languages
- ✅ `property-form.tsx` - Boroughs

---

### **2. Housing Profile API** (`use-housing-profile.ts`)
Manages tenant housing profiles with full CRUD operations.

**Features:**
- Fetch user's housing profile
- Create new profile
- Update existing profile
- Toggle directory visibility
- Manage move reasons (many-to-many)
- **NEW:** Manage languages (many-to-many)
- **NEW:** Auto-assign agent via `match_agent_for_profile()` RPC

**Used In:**
- ✅ `housing-profile-form.tsx` - Full profile management
- ✅ `app/dashboard/housing-profile/page.tsx` - Dashboard integration

**Database Tables:**
- `housing_profiles` - Main profile data
- `housing_profile_move_reasons` - Move reasons junction
- `housing_profile_languages` - Languages junction (NEW)

---

### **3. Agent Profile API** (`use-agent-profile.ts`)
Manages agent profiles with subscription/trial logic.

**Features:**
- Fetch agent profile
- Create new agent profile
- Update profile
- Toggle active status
- Manage languages (many-to-many)
- Trial period tracking
- Subscription status

**Used In:**
- ✅ `agent-profile-form.tsx` - Full agent profile management

**Database Tables:**
- `agent_profiles` - Main agent data
- `agent_languages` - Languages junction

---

### **4. Properties/Units API** (`use-properties.ts`)
Manages landlord property listings.

**Features:**
- Fetch all user properties
- Create new property
- Update property
- Delete property

**Used In:**
- ✅ `property-form.tsx` - Unit management
- ✅ `app/directory/page.tsx` - User's units for matching

**Database Table:**
- `properties` - Property listings

---

### **5. Tenant Directory API** (`use-tenant-directory.ts`)
Public/authenticated view of tenant profiles with filtering.

**Features:**
- Fetch visible tenant profiles
- Filter by:
  - Borough
  - Bedrooms
  - Voucher type
  - Readiness
  - Has pets

**Used In:**
- ✅ `app/directory/page.tsx` - **NEWLY CONNECTED**

**Database View:**
- `tenant_directory` - Materialized view of visible housing profiles

---

### **6. Agent Directory API** (`use-agent-directory.ts`)
Search and view active agents.

**Features:**
- Fetch all active agents
- Search agent by ID (7-digit code)

**Used In:**
- ✅ `housing-profile-form.tsx` - "Find My Agent" search
- ✅ `property-form.tsx` - "Find an Agent" search

**Database View:**
- `agent_directory` - View of active agent profiles

---

### **7. Matches API** (`use-matches.ts`)
Manages landlord-tenant matching.

**Features:**
- Fetch user's matches
- Create new match
- Update match status
- Respond to match

**Database Table:**
- `matches` - Match records

---

### **8. Notifications API** (`use-notifications.ts`)
User notifications system.

**Features:**
- Fetch user notifications
- Mark as read
- Delete notifications

**Database Table:**
- `notifications` - User notifications

---

## **Recent Updates**

### ✅ **Just Connected:**
1. **Tenant Directory Page** (`app/directory/page.tsx`)
   - Now uses `useTenantDirectory()` hook
   - Filters work dynamically
   - Search functionality added
   - Loading state implemented

### ✅ **Already Connected:**
1. **Housing Profile Form** - All lookup data, languages, auto-agent assignment
2. **Agent Profile Form** - All lookup data, languages
3. **Property Form** - Boroughs, agent search
4. **All Dashboard Pages** - Using respective hooks

---

## **Database Functions (RPC)**

### **Auto-Assign Agent** (`match_agent_for_profile`)
**Location:** `scripts/004-auto-assign-agent.sql`

**Logic:**
1. Get profile's borough and languages
2. Find active agents in same borough
3. Prioritize agents speaking profile's languages
4. Randomly select from matches
5. Update profile with assigned agent

**Called By:**
- `useHousingProfile.createProfile()` - When `has_agent_in_house = true`
- `useHousingProfile.updateProfile()` - When switching to "The House"

---

## **Summary**

✅ **All forms are using dynamic APIs**
✅ **All lookup tables are connected**
✅ **Directory page now uses real data**
✅ **Agent auto-assignment is functional**
✅ **Language selection is implemented**

**No hardcoded data remains in the application!**
