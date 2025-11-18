import { Request, Response } from 'express';

// Default Kit Configuration
const DEFAULT_KIT_DEVICES = {
    communicationHub: 1,
    motionSensors: 4,
    openCloseSensors: 3,
    bedOccupancyMat: 1,
    chairOccupancyMat: 1,
};

export const addNewClient = async (req: Request, res: Response): Promise<void> => {
    try {
        const db = await connectToDatabase();

        // Extract all fields from request body
        const {
            firstName, lastName, hccId, room_name, BuildingName, use_Org_Address,
            addressLine1, addressLine2, city, state, zipCode, timeZone,
            primaryPhone, primaryIsCellular, receiveSMS1,
            secondaryPhone, secondaryIsCellular, receiveSMS2,
            emailAddress, emergencyServicesPhone, lockBox, lockBoxNotes, Pass_Phrase,
            dob, age, height, weight, gender, alexa_enable,
            PrimaryCountryName, PrimaryCountryCode, SecondaryCountryName, SecondaryCountryCode,
            loginAccess, userName, totpMode,

            // Shipping Address Fields
            separateShippingAddress,
            shippingFirstName,
            shippingLastName,
            shippingAddressLine1,
            shippingAddressLine2,
            shippingCity,
            shippingState,
            shippingZipCode,

            // Zemplee Kit Fields
            zempleeKit,
            addon_motionSensors,
            addon_motionSensors_count,
            addon_openClose,
            addon_openClose_count,
            addon_bedMat,
            addon_bedMat_count,
            addon_chairMat,
            addon_chairMat_count,
            addon_echoShow,
            addon_echoShow_count,
            addon_bpMonitor,
            addon_bpMonitor_count,

            // New Add-on Fields
            addon_toiletMat,
            addon_toiletMat_count,
            addon_doubleDoorSensor,
            addon_doubleDoorSensor_count,
            addon_bedMatSensor,
            addon_bedMatSensor_count,
            addon_thermostat,
            addon_thermostat_count,
            addon_weighScale,
            addon_weighScale_count,
            addon_pulseOximeter,
            addon_pulseOximeter_count
        } = req.body;

        console.log(req.body);

        const bfstart = "06:00";
        const bfend = "08:00";
        const lunchstart = "11:00";
        const lunchend = "13:00";
        const snackStart = "16:00";
        const snackEnd = "18:00";
        const dinnerStart = "19:00";
        const dinnerend = "21:00";
        const sunTo1 = "00:00";
        const endTime = 1440;
        const startTime2 = 0;

        const sleep = "20:00";
        const wakeUp = "06:00";
        const outOfBed = "08:00";
        const inBedBy = "22:00";

        const Medbfstart = "06:00";
        const Medbfend = "08:00";
        const Medlunchstart = "11:00";
        const Medlunchend = "13:00";
        const MedsnackStart = "16:00";
        const MedsnackEnd = "18:00";
        const MeddinnerStart = "19:00";
        const Meddinnerend = "21:00";

        const bedturnmrngfrom = "06:00";
        const bedturnmrngto = "08:00";
        const bedturnmiddayfrom = "11:00";
        const bedturnmiddayto = "13:00";
        const bedturnafternoonfrom = "16:00";
        const bedturnafternoonto = "18:00";
        const bedturneveningfrom = "19:00";
        const bedturneveningto = "21:00";

        // Validate required fields
        if (!firstName || !lastName) {
            res.status(400).json({ message: 'All fields (firstName, lastName) are required' });
            return;
        }

        console.log("emailAddress : ", emailAddress);
        console.log("userName : ", userName);

        const safeEmail = emailAddress?.trim() === "" ? null : emailAddress;
        const safeuserName = userName?.trim() === "" ? null : userName;

        if (safeEmail) {
            const [emailCheck]: any = await db.execute(
                `SELECT email FROM users WHERE email = ?
                 UNION
                 SELECT emailAddress FROM contact WHERE emailAddress = ?
                 UNION
                 SELECT emailAddress FROM Client WHERE emailAddress = ?`,
                [safeEmail, safeEmail, safeEmail]
            );

            console.log("Email Check Query Result:", emailCheck);

            if (emailCheck.length > 0) {
                console.error(`Error: ${safeEmail} Email already exists.`);
                res.status(402).json({ emailAddress: `Email already exists` });
                return;
            }
        }

        if (safeuserName) {
            const [userNameCheck]: any = await db.execute(
                `SELECT userName FROM users WHERE userName = ?
                UNION
                SELECT userName FROM contact WHERE userName = ?
                UNION
                SELECT userName FROM Client WHERE userName = ?`,
                [safeuserName, safeuserName, safeuserName]
            );

            console.log("userName Check Query Result:", userNameCheck);

            if (userNameCheck.length > 0) {
                console.error(`Error: ${safeuserName} userName already exists.`);
                res.status(402).json({ userName: `userName already exists` });
                return;
            }
        }

        const Org_Address = use_Org_Address ? 1 : 0;
        const alexa = alexa_enable ? 1 : 0;
        const formattedreceiveSMS1 = receiveSMS1 ? 1 : 0;
        const formattedreceiveSMS2 = receiveSMS2 ? 1 : 0;
        console.log("Org_Address: ", Org_Address);
        console.log("alexa: ", alexa);

        const contactTableName = 'contact';
        const sensorTable = 'sensorData';
        const sensorInfoTable = 'sensorInfo';
        const alertTable = 'alert';

        const C_weight = weight && weight.trim() !== "" ? weight : null;
        console.log("weight: ", C_weight);

        let { nickNameMember, nickNameFamily } = req.body;
        console.log(req.body);
        if (nickNameMember == '') {
            nickNameMember = 'Member';
        }
        if (nickNameFamily == '') {
            nickNameFamily = 'Loved one';
        }

        const insertQuery = `INSERT INTO Client (firstName, lastName, hccId, room_name, BuildingName, use_Org_Address, addressLine1, addressLine2, city, state, zipCode, timeZone, primaryPhone, primaryCellular, receiveSMS1, secondaryPhone, secondaryCellular, receiveSMS2, emailAddress, emergencyServicesPhone, lockBox, lockBoxNotes, Pass_Phrase, dob, age, height, weight, gender, NicknameMember, NicknameFamily, alexa_enable, contactTableName, sensorTable, sensorInfoTable, alertTable, PrimaryCountryName, PrimaryCountryCode, SecondaryCountryName, SecondaryCountryCode, LoginAccess, userName, totpMode, creationDate) Values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, NOW())`;

        const [insertResult] = await db.execute(insertQuery, [firstName, lastName, hccId, room_name, BuildingName, Org_Address, addressLine1, addressLine2, city, state, zipCode, timeZone, primaryPhone, primaryIsCellular, formattedreceiveSMS1, secondaryPhone, secondaryIsCellular, formattedreceiveSMS2, emailAddress, emergencyServicesPhone, lockBox, lockBoxNotes, Pass_Phrase, dob, age, height, C_weight, gender, nickNameMember, nickNameFamily, alexa, contactTableName, sensorTable, sensorInfoTable, alertTable, PrimaryCountryName, PrimaryCountryCode, SecondaryCountryName, SecondaryCountryCode, loginAccess, userName, totpMode]);
        console.log(insertResult);

        if (insertResult && (insertResult as any).affectedRows > 0) {
            const newClientId = (insertResult as any).insertId;
            const firstName = req.body.firstName;
            const emailAddress = req.body.emailAddress;
            const userName = req.body.userName;
            console.log("Newly Inserted Client ID:", newClientId);
            console.log("Newly Inserted firstName:", firstName);
            console.log("Newly Inserted emailAddress:", emailAddress);
            console.log("Newly Inserted userName:", userName);

            const [timezoneResult]: any = await db.execute('SELECT timeZoneVal FROM timeZones WHERE timeZoneId = ?', [timeZone]);

            const fetchedTimeZone = timezoneResult.length > 0 ? timezoneResult[0].timeZoneVal : "UTC";
            console.log("Fetched TimeZone:", fetchedTimeZone);

            const bfstarts = await timeToUTCMin(bfstart, fetchedTimeZone);
            const bfends = await timeToUTCMin(bfend, fetchedTimeZone);
            const lunchstarts = await timeToUTCMin(lunchstart, fetchedTimeZone);
            const lunchends = await timeToUTCMin(lunchend, fetchedTimeZone);
            const snackStarts = await timeToUTCMin(snackStart, fetchedTimeZone);
            const snackEnds = await timeToUTCMin(snackEnd, fetchedTimeZone);
            const dinnerStarts = await timeToUTCMin(dinnerStart, fetchedTimeZone);
            const dinnerends = await timeToUTCMin(dinnerend, fetchedTimeZone);

            const sunTo1s = await unShiftSchedule(sunTo1, fetchedTimeZone);

            const sleeps = await timeToUTCMin(sleep, fetchedTimeZone);
            const wakeUps = await timeToUTCMin(wakeUp, fetchedTimeZone);
            const outOfBeds = await timeToUTCMin(outOfBed, fetchedTimeZone);
            const inBedBys = await timeToUTCMin(inBedBy, fetchedTimeZone);

            const Medbfstarts = await timeToUTCMin(Medbfstart, fetchedTimeZone);
            const Medbfends = await timeToUTCMin(Medbfend, fetchedTimeZone);
            const Medlunchstarts = await timeToUTCMin(Medlunchstart, fetchedTimeZone);
            const Medlunchends = await timeToUTCMin(Medlunchend, fetchedTimeZone);
            const MedsnackStarts = await timeToUTCMin(MedsnackStart, fetchedTimeZone);
            const MedsnackEnds = await timeToUTCMin(MedsnackEnd, fetchedTimeZone);
            const MeddinnerStarts = await timeToUTCMin(MeddinnerStart, fetchedTimeZone);
            const Meddinnerends = await timeToUTCMin(Meddinnerend, fetchedTimeZone);

            const bedturnmrngfroms = await timeToUTCMin(bedturnmrngfrom, fetchedTimeZone);
            const bedturnmrngtos = await timeToUTCMin(bedturnmrngto, fetchedTimeZone);
            const bedturnmiddayfroms = await timeToUTCMin(bedturnmiddayfrom, fetchedTimeZone);
            const bedturnmiddaytos = await timeToUTCMin(bedturnmiddayto, fetchedTimeZone);
            const bedturnafternoonfroms = await timeToUTCMin(bedturnafternoonfrom, fetchedTimeZone);
            const bedturnafternoontos = await timeToUTCMin(bedturnafternoonto, fetchedTimeZone);
            const bedturneveningfroms = await timeToUTCMin(bedturneveningfrom, fetchedTimeZone);
            const bedturneveningtos = await timeToUTCMin(bedturneveningto, fetchedTimeZone);

            const firstLetter = firstName.charAt(0).toLowerCase();
            const emailLastName = emailAddress.split('@')[0].split('.').pop()?.toLowerCase() || "";
            const thirdpartyAcct = `${firstLetter}${emailLastName}_client${newClientId}@zemplee.net`;
            const thirdpartyPassword = `Zemplee${newClientId}`;

            const updateQuery = `UPDATE Client SET thirdpartyPassword = ?, thirdpartyAccount = ?, breakfastStart = ?, breakfastEnd = ?, lunchStart = ?, lunchEnd = ?, snackStart = ?, snackEnd = ?, dinnerStart = ?, dinnerEnd = ?, medicationbreakfastStart = ?, medicationbreakfastEnd = ?, medicationlunchStart = ?, medicationlunchEnd = ?, medicationsnackStart = ?, medicationsnackEnd = ?, medicationdinnerStart = ?, medicationdinnerEnd = ?, bedTurnScheduleMorningfrom = ?, bedTurnScheduleMorningTo = ?, bedTurnScheduleMid_dayfrom = ?, bedTurnScheduleMid_dayTo = ?, bedTurnScheduleLateAfternoonfrom = ?, bedTurnScheduleLateAfternoonTo = ?, bedTurnScheduleEveningfrom = ?, bedTurnScheduleEveningTo = ?, bedTurnBuffer = ?, vitalalertcheck = ?, sunTo1 = ?, sunFrom3 = ?, monTo1 = ?, monFrom3 = ?, tuesTo1 = ?, tuesFrom3 = ?, wedTo1 = ?, wedFrom3 = ?, thursTo1 = ?, thursFrom3 = ?, friTo1 = ?, friFrom3 = ?, satTo1 = ?, satFrom3 = ?, sunTo3 = ?, monTo3 = ?, tuesTo3 = ?, wedTo3 = ?, thursTo3 = ?, friTo3 = ?, satTo3 = ?, sunFrom1 = ?, monFrom1 = ?, tuesFrom1 = ?, wedFrom1 = ?, thursFrom1 = ?, friFrom1 = ?, satFrom1 = ?, sleep = ?, wakeUp = ?, outOfBed = ?, Inbed = ? WHERE clientId = ?`;
            await db.execute(updateQuery, [thirdpartyPassword, thirdpartyAcct,
                bfstarts, bfends, lunchstarts, lunchends, snackStarts, snackEnds, dinnerStarts, dinnerends,
                Medbfstarts, Medbfends, Medlunchstarts, Medlunchends, MedsnackStarts, MedsnackEnds, MeddinnerStarts, Meddinnerends,
                bedturnmrngfroms, bedturnmrngtos, bedturnmiddayfroms, bedturnmiddaytos, bedturnafternoonfroms, bedturnafternoontos, bedturneveningfroms, bedturneveningtos,
                "", 0,
                sunTo1s, sunTo1s, sunTo1s, sunTo1s, sunTo1s, sunTo1s, sunTo1s,
                sunTo1s, sunTo1s, sunTo1s, sunTo1s, sunTo1s, sunTo1s, sunTo1s,
                endTime, endTime, endTime, endTime, endTime, endTime, endTime,
                startTime2, startTime2, startTime2, startTime2, startTime2, startTime2, startTime2,
                sleeps, wakeUps, outOfBeds, inBedBys, newClientId]);

            // Check if the isConsentRequired is true for the hccId
            const [hccResult]: any = await db.execute('SELECT isConsentRequired FROM homeCareCompany WHERE hccId = ?', [hccId]);
            const isConsentRequired = hccResult.length > 0 && hccResult[0].isConsentRequired == 1;

            if (isConsentRequired) {
                const consentInsertQuery = `INSERT INTO clientConsent (clientId, hccId, isConsentSubmitted) VALUES (?, ?, 0)
                                            ON DUPLICATE KEY UPDATE isConsentSubmitted = 0;`;
                await db.execute(consentInsertQuery, [newClientId, hccId]);
                console.log("Inserted into clientConsent table for clientId:", newClientId);
            }

            // ========================================
            // SHIPPING AND DEVICE ORDER HANDLING
            // ========================================

            // Determine shipping address (use separate shipping if provided, else use main address)
            const finalShippingFirstName = separateShippingAddress ? shippingFirstName : firstName;
            const finalShippingLastName = separateShippingAddress ? shippingLastName : lastName;
            const finalShippingAddressLine1 = separateShippingAddress ? shippingAddressLine1 : addressLine1;
            const finalShippingAddressLine2 = separateShippingAddress ? shippingAddressLine2 : addressLine2;
            const finalShippingCity = separateShippingAddress ? shippingCity : city;
            const finalShippingState = separateShippingAddress ? shippingState : state;
            const finalShippingZipCode = separateShippingAddress ? shippingZipCode : zipCode;

            console.log("Shipping Address:", {
                firstName: finalShippingFirstName,
                lastName: finalShippingLastName,
                addressLine1: finalShippingAddressLine1,
                city: finalShippingCity,
                state: finalShippingState,
                zipCode: finalShippingZipCode
            });

            // Calculate device counts (default kit + add-ons)
            let deviceCounts = {
                communicationHub: 0,
                motionSensors: 0,
                openCloseSensors: 0,
                bedOccupancyMat: 0,
                chairOccupancyMat: 0,
                echoShow: 0,
                bpMonitor: 0,
                toiletMat: 0,
                doubleDoorSensor: 0,
                bedMatSensor: 0,
                thermostat: 0,
                weighScale: 0,
                pulseOximeter: 0
            };

            // If Zemplee Kit is ordered, add default kit devices
            if (zempleeKit) {
                deviceCounts.communicationHub += DEFAULT_KIT_DEVICES.communicationHub;
                deviceCounts.motionSensors += DEFAULT_KIT_DEVICES.motionSensors;
                deviceCounts.openCloseSensors += DEFAULT_KIT_DEVICES.openCloseSensors;
                deviceCounts.bedOccupancyMat += DEFAULT_KIT_DEVICES.bedOccupancyMat;
                deviceCounts.chairOccupancyMat += DEFAULT_KIT_DEVICES.chairOccupancyMat;
                console.log("Zemplee Kit ordered - default devices added");
            }

            // Add addon devices
            if (addon_motionSensors) deviceCounts.motionSensors += parseInt(addon_motionSensors_count) || 0;
            if (addon_openClose) deviceCounts.openCloseSensors += parseInt(addon_openClose_count) || 0;
            if (addon_bedMat) deviceCounts.bedOccupancyMat += parseInt(addon_bedMat_count) || 0;
            if (addon_chairMat) deviceCounts.chairOccupancyMat += parseInt(addon_chairMat_count) || 0;
            if (addon_echoShow) deviceCounts.echoShow += parseInt(addon_echoShow_count) || 0;
            if (addon_bpMonitor) deviceCounts.bpMonitor += parseInt(addon_bpMonitor_count) || 0;

            // New add-ons
            if (addon_toiletMat) deviceCounts.toiletMat += parseInt(addon_toiletMat_count) || 0;
            if (addon_doubleDoorSensor) deviceCounts.doubleDoorSensor += parseInt(addon_doubleDoorSensor_count) || 0;
            if (addon_bedMatSensor) deviceCounts.bedMatSensor += parseInt(addon_bedMatSensor_count) || 0;
            if (addon_thermostat) deviceCounts.thermostat += parseInt(addon_thermostat_count) || 0;
            if (addon_weighScale) deviceCounts.weighScale += parseInt(addon_weighScale_count) || 0;
            if (addon_pulseOximeter) deviceCounts.pulseOximeter += parseInt(addon_pulseOximeter_count) || 0;

            console.log("Final Device Counts:", deviceCounts);

            // Insert into DeviceOrder table (only if kit or addons are ordered)
            const hasDeviceOrder = zempleeKit || addon_motionSensors || addon_openClose || addon_bedMat ||
                                   addon_chairMat || addon_echoShow || addon_bpMonitor || addon_toiletMat ||
                                   addon_doubleDoorSensor || addon_bedMatSensor || addon_thermostat ||
                                   addon_weighScale || addon_pulseOximeter;

            if (hasDeviceOrder) {
                const deviceOrderInsertQuery = `
                    INSERT INTO DeviceOrder (
                        clientId, hccId,
                        shippingFirstName, shippingLastName,
                        shippingAddressLine1, shippingAddressLine2,
                        shippingCity, shippingState, shippingZipCode,
                        zempleeKit,
                        communicationHub, motionSensors, openCloseSensors,
                        bedOccupancyMat, chairOccupancyMat, echoShow, bpMonitor,
                        toiletMat, doubleDoorSensor, bedMatSensor,
                        thermostat, weighScale, pulseOximeter,
                        orderStatus
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
                `;

                await db.execute(deviceOrderInsertQuery, [
                    newClientId, hccId,
                    finalShippingFirstName, finalShippingLastName,
                    finalShippingAddressLine1, finalShippingAddressLine2,
                    finalShippingCity, finalShippingState, finalShippingZipCode,
                    zempleeKit ? 1 : 0,
                    deviceCounts.communicationHub, deviceCounts.motionSensors, deviceCounts.openCloseSensors,
                    deviceCounts.bedOccupancyMat, deviceCounts.chairOccupancyMat, deviceCounts.echoShow, deviceCounts.bpMonitor,
                    deviceCounts.toiletMat, deviceCounts.doubleDoorSensor, deviceCounts.bedMatSensor,
                    deviceCounts.thermostat, deviceCounts.weighScale, deviceCounts.pulseOximeter
                ]);

                console.log("Device order created successfully for clientId:", newClientId);
            } else {
                console.log("No device order created - no kit or addons selected");
            }

            res.status(201).json({
                message: 'Member added successfully',
                clientId: (insertResult as any).insertId,
                deviceOrderCreated: hasDeviceOrder
            });

            if (emailAddress) {
                await userVarify(emailAddress, userName, firstName, res);
                console.log("Verification email sent to:", emailAddress);
            }
        } else {
            res.status(500).json({ message: 'Failed to add Member. Please try again later.' });
        }

    } catch (err) {
        console.error('Error adding Member:', (err as Error).message);
        res.status(500).json({ message: 'Unable to process request. Please try again later.' });
    }
};
