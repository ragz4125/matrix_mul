# Client Registration with Device Order Implementation Guide

## Overview
This implementation adds support for shipping address management and device order tracking when registering new clients in the healthcare monitoring system.

## Key Features

### 1. **Shipping Address Management**
- Supports separate shipping address or uses client's main address
- If `separateShippingAddress` is `true`, uses dedicated shipping fields
- Otherwise, defaults to client's main address (addressLine1, city, state, zipCode)

### 2. **Device Order Tracking**
- Tracks Zemplee Kit and add-on devices per client
- Stores shipping information for device delivery
- Maintains device counts with default kit quantities + add-ons

### 3. **Default Zemplee Kit Contents**
When `zempleeKit` is selected, the following devices are included by default:
- **1x** Communication Hub
- **4x** Motion Sensors
- **3x** Open/Close Sensors
- **1x** Bed Occupancy Mat
- **1x** Chair Occupancy Mat

### 4. **Available Add-on Devices**
Additional devices that can be added to the order:
- Motion Sensors
- Open/Close Sensors
- Bed Occupancy Mat
- Chair Occupancy Mat
- Alexa Echo Show
- Blood Pressure Monitor
- **Toilet Occupancy Mat** (NEW)
- **Double Door Sensor** (NEW)
- **Bed Mat Sensor** (NEW)
- **Thermostat** (NEW)
- **Weigh Scale** (NEW)
- **Pulse Oximeter** (NEW)

---

## Database Schema

### DeviceOrder Table

```sql
CREATE TABLE IF NOT EXISTS DeviceOrder (
    orderId INT AUTO_INCREMENT PRIMARY KEY,
    clientId INT NOT NULL,
    hccId INT NOT NULL,

    -- Shipping Address
    shippingFirstName VARCHAR(100),
    shippingLastName VARCHAR(100),
    shippingAddressLine1 VARCHAR(255),
    shippingAddressLine2 VARCHAR(255),
    shippingCity VARCHAR(100),
    shippingState VARCHAR(50),
    shippingZipCode VARCHAR(20),

    -- Kit Information
    zempleeKit TINYINT(1) DEFAULT 0,

    -- Device Counts
    communicationHub INT DEFAULT 0,
    motionSensors INT DEFAULT 0,
    openCloseSensors INT DEFAULT 0,
    bedOccupancyMat INT DEFAULT 0,
    chairOccupancyMat INT DEFAULT 0,
    echoShow INT DEFAULT 0,
    bpMonitor INT DEFAULT 0,
    toiletMat INT DEFAULT 0,
    doubleDoorSensor INT DEFAULT 0,
    bedMatSensor INT DEFAULT 0,
    thermostat INT DEFAULT 0,
    weighScale INT DEFAULT 0,
    pulseOximeter INT DEFAULT 0,

    -- Order Metadata
    orderDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    lastModified TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    orderStatus VARCHAR(50) DEFAULT 'pending',

    -- Foreign Keys
    CONSTRAINT fk_deviceorder_client FOREIGN KEY (clientId)
        REFERENCES Client(clientId) ON DELETE CASCADE,
    CONSTRAINT fk_deviceorder_hcc FOREIGN KEY (hccId)
        REFERENCES homeCareCompany(hccId) ON DELETE CASCADE
);
```

---

## Implementation Steps

### Step 1: Create Database Table
Run the SQL schema file to create the `DeviceOrder` table:
```bash
mysql -u your_user -p your_database < DeviceOrder_Schema.sql
```

### Step 2: Update Backend Controller
Replace the existing `addNewClient` function with the updated version from `addNewClient_Updated.ts`.

**Key Changes:**
1. **Extract new fields from req.body:**
   ```typescript
   const {
       // ... existing fields ...
       separateShippingAddress,
       shippingFirstName,
       shippingLastName,
       // ... shipping fields ...
       zempleeKit,
       addon_motionSensors,
       addon_motionSensors_count,
       // ... addon fields ...
   } = req.body;
   ```

2. **Determine shipping address:**
   ```typescript
   const finalShippingFirstName = separateShippingAddress
       ? shippingFirstName
       : firstName;
   // ... same for other address fields
   ```

3. **Calculate device counts:**
   ```typescript
   // Start with defaults if kit ordered
   if (zempleeKit) {
       deviceCounts.communicationHub += 1;
       deviceCounts.motionSensors += 4;
       // ...
   }

   // Add addon quantities
   if (addon_motionSensors) {
       deviceCounts.motionSensors += parseInt(addon_motionSensors_count) || 0;
   }
   ```

4. **Insert device order:**
   ```typescript
   await db.execute(deviceOrderInsertQuery, [
       newClientId, hccId,
       finalShippingFirstName, finalShippingLastName,
       // ... all device counts
   ]);
   ```

### Step 3: Update Frontend
The frontend component `AddClient_Updated.tsx` already includes:
- Shipping address fields (conditional rendering)
- All device add-on checkboxes with quantity inputs
- Proper validation for all new fields

---

## Business Logic

### Shipping Address Priority
```
IF separateShippingAddress === true THEN
    Use: shippingFirstName, shippingLastName, shippingAddressLine1, etc.
ELSE
    Use: firstName, lastName, addressLine1, etc.
END IF
```

### Device Count Calculation
```
Total Device Count = Default Kit Count + Add-on Count

Example:
- Zemplee Kit ordered: 4 motion sensors (default)
- Add-on selected: 2 additional motion sensors
- Total: 6 motion sensors
```

### Order Creation Rules
A device order is created only if:
- `zempleeKit === true`, OR
- Any addon field is checked (addon_motionSensors, addon_echoShow, etc.)

If neither condition is met, no record is inserted into `DeviceOrder` table.

---

## API Request/Response

### Request Body (Sample)
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "hccId": 1,
  "addressLine1": "123 Main St",
  "city": "Boston",
  "state": "MA",
  "zipCode": "02101",
  "separateShippingAddress": true,
  "shippingFirstName": "Jane",
  "shippingLastName": "Doe",
  "shippingAddressLine1": "456 Ship St",
  "shippingCity": "Cambridge",
  "shippingState": "MA",
  "shippingZipCode": "02138",
  "zempleeKit": true,
  "addon_motionSensors": true,
  "addon_motionSensors_count": 2,
  "addon_echoShow": true,
  "addon_echoShow_count": 1
}
```

### Response (Success)
```json
{
  "message": "Member added successfully",
  "clientId": 123,
  "deviceOrderCreated": true
}
```

### Resulting Device Counts in Database
```
communicationHub: 1      (from kit)
motionSensors: 6         (4 from kit + 2 addon)
openCloseSensors: 3      (from kit)
bedOccupancyMat: 1       (from kit)
chairOccupancyMat: 1     (from kit)
echoShow: 1              (addon only)
bpMonitor: 0
toiletMat: 0
doubleDoorSensor: 0
bedMatSensor: 0
thermostat: 0
weighScale: 0
pulseOximeter: 0
```

---

## Testing Checklist

### Scenario 1: Kit Only (No Separate Shipping)
- [ ] Select Zemplee Kit
- [ ] Do NOT check separateShippingAddress
- [ ] Submit form
- [ ] Verify DeviceOrder uses client's main address
- [ ] Verify device counts match default kit

### Scenario 2: Kit + Add-ons (Separate Shipping)
- [ ] Select Zemplee Kit
- [ ] Check separateShippingAddress
- [ ] Fill shipping address fields
- [ ] Select add-ons with quantities
- [ ] Submit form
- [ ] Verify DeviceOrder uses shipping address
- [ ] Verify device counts = kit defaults + addon quantities

### Scenario 3: Add-ons Only (No Kit)
- [ ] Do NOT select Zemplee Kit
- [ ] Select only add-ons
- [ ] Submit form
- [ ] Verify DeviceOrder created with only addon counts
- [ ] Verify default kit devices are 0

### Scenario 4: No Devices
- [ ] Do NOT select kit or add-ons
- [ ] Submit form
- [ ] Verify NO DeviceOrder record created
- [ ] Verify client still created successfully

---

## Database Queries

### Retrieve Order for Client
```sql
SELECT * FROM DeviceOrder WHERE clientId = ?;
```

### Get All Pending Orders
```sql
SELECT
    do.*,
    c.firstName,
    c.lastName,
    hcc.companyName
FROM DeviceOrder do
JOIN Client c ON do.clientId = c.clientId
JOIN homeCareCompany hcc ON do.hccId = hcc.hccId
WHERE do.orderStatus = 'pending'
ORDER BY do.orderDate DESC;
```

### Update Order Status
```sql
UPDATE DeviceOrder
SET orderStatus = 'shipped'
WHERE orderId = ?;
```

---

## Security Considerations

1. **Input Validation**: All addon counts are validated on frontend (min: 1)
2. **SQL Injection Protection**: Using parameterized queries
3. **Data Integrity**: Foreign key constraints ensure referential integrity
4. **Transaction Safety**: Consider wrapping client + order creation in a transaction

---

## Future Enhancements

1. **Order Tracking**: Add tracking number field
2. **Order History**: Log status changes
3. **Inventory Management**: Integrate with inventory system
4. **Automated Emails**: Send order confirmation emails
5. **Bulk Ordering**: Support multiple clients in one order

---

## Troubleshooting

### Issue: DeviceOrder not created
**Check:**
- Is `zempleeKit` or any addon checked?
- Check console logs for "No device order created" message
- Verify database connection

### Issue: Wrong device counts
**Check:**
- Frontend validation (quantities must be >= 1)
- Backend DEFAULT_KIT_DEVICES constant
- parseInt() calls for addon counts

### Issue: Shipping address not saved correctly
**Check:**
- `separateShippingAddress` boolean value
- Frontend conditional rendering
- Backend ternary logic for address fields

---

## Support

For questions or issues:
1. Check console logs (both frontend and backend)
2. Verify database schema matches documentation
3. Review DeviceOrder table data
4. Check foreign key constraints

---

## Version History

- **v1.0.0** (2024-11-18)
  - Initial implementation
  - Added 6 new device types
  - Shipping address support
  - Device order tracking
