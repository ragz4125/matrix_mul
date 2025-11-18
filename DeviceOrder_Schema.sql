-- DeviceOrder Table Schema
-- This table stores shipping and device order information for each client

CREATE TABLE IF NOT EXISTS DeviceOrder (
    orderId INT AUTO_INCREMENT PRIMARY KEY,
    clientId INT NOT NULL,
    hccId INT NOT NULL,

    -- Shipping Address Information
    shippingFirstName VARCHAR(100),
    shippingLastName VARCHAR(100),
    shippingAddressLine1 VARCHAR(255),
    shippingAddressLine2 VARCHAR(255),
    shippingCity VARCHAR(100),
    shippingState VARCHAR(50),
    shippingZipCode VARCHAR(20),

    -- Kit Information
    zempleeKit TINYINT(1) DEFAULT 0 COMMENT 'Whether the main Zemplee kit was ordered',

    -- Device Counts (Default Kit + Add-ons)
    communicationHub INT DEFAULT 0,
    motionSensors INT DEFAULT 0,
    openCloseSensors INT DEFAULT 0,
    bedOccupancyMat INT DEFAULT 0,
    chairOccupancyMat INT DEFAULT 0,
    echoShow INT DEFAULT 0,
    bpMonitor INT DEFAULT 0,

    -- New Add-on Device Counts
    toiletMat INT DEFAULT 0,
    doubleDoorSensor INT DEFAULT 0,
    bedMatSensor INT DEFAULT 0,
    thermostat INT DEFAULT 0,
    weighScale INT DEFAULT 0,
    pulseOximeter INT DEFAULT 0,

    -- Order Metadata
    orderDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    lastModified TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    orderStatus VARCHAR(50) DEFAULT 'pending' COMMENT 'pending, processing, shipped, delivered, cancelled',

    -- Foreign Key Constraints
    CONSTRAINT fk_deviceorder_client FOREIGN KEY (clientId) REFERENCES Client(clientId) ON DELETE CASCADE,
    CONSTRAINT fk_deviceorder_hcc FOREIGN KEY (hccId) REFERENCES homeCareCompany(hccId) ON DELETE CASCADE,

    -- Indexes for performance
    INDEX idx_clientId (clientId),
    INDEX idx_hccId (hccId),
    INDEX idx_orderDate (orderDate),
    INDEX idx_orderStatus (orderStatus)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
