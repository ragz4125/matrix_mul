export const addNewClient = async (req: Request, res: Response): Promise<void> => {
    try {
        const db = await connectToDatabase();

        const {
            firstName, lastName, hccId, room_name, BuildingName, use_Org_Address,
            addressLine1, addressLine2, city, state, zipCode, timeZone,
            primaryPhone, primaryIsCellular, receiveSMS1, secondaryPhone,
            secondaryIsCellular, receiveSMS2, emailAddress, emergencyServicesPhone,
            lockBox, lockBoxNotes, Pass_Phrase, dob, age, height, weight, gender,
            alexa_enable, PrimaryCountryName, PrimaryCountryCode, SecondaryCountryName,
            SecondaryCountryCode, loginAccess, userName, totpMode,
            separateShippingAddress, shippingFirstName, shippingLastName,
            shippingAddressLine1, shippingAddressLine2, shippingCity, shippingState,
            shippingZipCode, zempleeKit, addon_motionSensors, addon_motionSensors_count,
            addon_openClose, addon_openClose_count, addon_bedMat, addon_bedMat_count,
            addon_chairMat, addon_chairMat_count, addon_echoShow, addon_echoShow_count,
            addon_bpMonitor, addon_bpMonitor_count
        } = req.body;

        console.log(req.body);

        // Time constants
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

        // Shipping address logic
        let finalShippingFirst = shippingFirstName;
        let finalShippingLast = shippingLastName;
        let finalShipAddr1 = shippingAddressLine1;
        let finalShipAddr2 = shippingAddressLine2;
        let finalShipCity = shippingCity;
        let finalShipState = shippingState;
        let finalShipZip = shippingZipCode;

        if (!separateShippingAddress) {
            finalShippingFirst = firstName;
            finalShippingLast = lastName;
            finalShipAddr1 = addressLine1;
            finalShipAddr2 = addressLine2;
            finalShipCity = city;
            finalShipState = state;
            finalShipZip = zipCode;
        }

        // Kit configuration logic
        let motionCount = zempleeKit ? 4 : 0;
        let openCloseCount = zempleeKit ? 3 : 0;
        let bedMatCount = zempleeKit ? 1 : 0;
        let chairMatCount = zempleeKit ? 1 : 0;
        let echoShowCount = 0;
        let bpMonitorCount = 0;

        if (addon_motionSensors)
            motionCount += Number(addon_motionSensors_count || 0);

        if (addon_openClose)
            openCloseCount += Number(addon_openClose_count || 0);

        if (addon_bedMat)
            bedMatCount += Number(addon_bedMat_count || 0);

        if (addon_chairMat)
            chairMatCount += Number(addon_chairMat_count || 0);

        if (addon_echoShow)
            echoShowCount = Number(addon_echoShow_count || 0);

        if (addon_bpMonitor)
            bpMonitorCount = Number(addon_bpMonitor_count || 0);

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

        // FIXED INSERT QUERY - 58 columns with 57 params + NOW()
        const insertQuery = `INSERT INTO Client (
            firstName, lastName, hccId, room_name, BuildingName,
            use_Org_Address, addressLine1, addressLine2, city, state, zipCode, timeZone,
            primaryPhone, primaryCellular, receiveSMS1,
            secondaryPhone, secondaryCellular, receiveSMS2,
            emailAddress, emergencyServicesPhone, lockBox, lockBoxNotes, Pass_Phrase,
            dob, age, height, weight, gender, NicknameMember, NicknameFamily,
            alexa_enable, contactTableName, sensorTable, sensorInfoTable, alertTable,
            PrimaryCountryName, PrimaryCountryCode, SecondaryCountryName, SecondaryCountryCode,
            LoginAccess, userName, totpMode,
            separateShippingAddress,
            shippingFirstName, shippingLastName,
            shippingAddressLine1, shippingAddressLine2,
            shippingCity, shippingState, shippingZipCode,
            kitMotionCount, kitOpenCloseCount,
            kitBedMatCount, kitChairMatCount,
            kitEchoShowCount, kitBpMonitorCount,
            zempleeKit,
            creationDate
        ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?,
            ?, ?, ?, ?,
            ?, ?, ?,
            ?,
            ?, ?,
            ?, ?,
            ?, ?, ?,
            ?, ?,
            ?, ?,
            ?, ?,
            ?,
            NOW()
        )`;

        const insertParams = [
            // Basic Info (12)
            firstName, lastName, hccId, room_name, BuildingName,
            Org_Address, addressLine1, addressLine2, city, state, zipCode, timeZone,

            // Primary Phone (3)
            primaryPhone, primaryIsCellular, formattedreceiveSMS1,

            // Secondary Phone (3)
            secondaryPhone, secondaryIsCellular, formattedreceiveSMS2,

            // Contact Info (5)
            emailAddress, emergencyServicesPhone, lockBox, lockBoxNotes, Pass_Phrase,

            // Personal Info (8)
            dob, age, height, C_weight, gender, nickNameMember, nickNameFamily, alexa,

            // Table Names (4)
            contactTableName, sensorTable, sensorInfoTable, alertTable,

            // Country Codes (4)
            PrimaryCountryName, PrimaryCountryCode, SecondaryCountryName, SecondaryCountryCode,

            // Login Info (3)
            loginAccess, userName, totpMode,

            // Shipping Address (8)
            separateShippingAddress ? 1 : 0,
            finalShippingFirst, finalShippingLast,
            finalShipAddr1, finalShipAddr2,
            finalShipCity, finalShipState, finalShipZip,

            // Kit Counts (6)
            motionCount, openCloseCount,
            bedMatCount, chairMatCount,
            echoShowCount, bpMonitorCount,

            // Zemplee Kit (1)
            zempleeKit ? 1 : 0
        ];

        console.log("Insert Params Count:", insertParams.length); // Should be 57
        console.log("Expected: 57 params + NOW() = 58 total values for 58 columns");

        const [insertResult] = await db.execute(insertQuery, insertParams);
        console.log(insertResult);

        if (insertResult && (insertResult as any).affectedRows > 0) {
            const newClientId = (insertResult as any).insertId;

            // Get timezone
            const [timezoneResult]: any = await db.execute('SELECT timeZoneVal FROM timeZones WHERE timeZoneId = ?', [timeZone]);
            const fetchedTimeZone = timezoneResult.length > 0 ? timezoneResult[0].timeZoneVal : "UTC";
            console.log("Fetched TimeZone:", fetchedTimeZone);

            // Convert times to UTC (you'll need to implement these functions)
            const bfstarts = await timeToUTCMin(bfstart, fetchedTimeZone);
            const bfends = await timeToUTCMin(bfend, fetchedTimeZone);
            const lunchstarts = await timeToUTCMin(lunchstart, fetchedTimeZone);
            const lunchends = await timeToUTCMin(lunchend, fetchedTimeZone);
            const snackStarts = await timeToUTCMin(snackStart, fetchedTimeZone);
            const snackEnds = await timeToUTCMin(snackEnd, fetchedTimeZone);
            const dinnerStarts = await timeToUTCMin(dinnerStart, fetchedTimeZone);
            const dinnerends = await timeToUTCMin(dinnerend, fetchedTimeZone);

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

            const sleeps = await timeToUTCMin(sleep, fetchedTimeZone);
            const wakeUps = await timeToUTCMin(wakeUp, fetchedTimeZone);
            const outOfBeds = await timeToUTCMin(outOfBed, fetchedTimeZone);
            const inBedBys = await timeToUTCMin(inBedBy, fetchedTimeZone);
            const sunTo1s = await timeToUTCMin(sunTo1, fetchedTimeZone);

            const firstLetter = firstName.charAt(0).toLowerCase();
            const emailLastName = emailAddress?.split('@')[0]?.split('.')?.pop()?.toLowerCase() || "";
            const thirdpartyAcct = `${firstLetter}${emailLastName}_client${newClientId}@zemplee.net`;
            const thirdpartyPassword = `Zemplee${newClientId}`;

            // Update query with converted times
            const updateQuery = `UPDATE Client SET
                thirdpartyPassword = ?, thirdpartyAccount = ?,
                breakfastStart = ?, breakfastEnd = ?, lunchStart = ?, lunchEnd = ?,
                snackStart = ?, snackEnd = ?, dinnerStart = ?, dinnerEnd = ?,
                medicationbreakfastStart = ?, medicationbreakfastEnd = ?,
                medicationlunchStart = ?, medicationlunchEnd = ?,
                medicationsnackStart = ?, medicationsnackEnd = ?,
                medicationdinnerStart = ?, medicationdinnerEnd = ?,
                bedTurnScheduleMorningfrom = ?, bedTurnScheduleMorningTo = ?,
                bedTurnScheduleMid_dayfrom = ?, bedTurnScheduleMid_dayTo = ?,
                bedTurnScheduleLateAfternoonfrom = ?, bedTurnScheduleLateAfternoonTo = ?,
                bedTurnScheduleEveningfrom = ?, bedTurnScheduleEveningTo = ?,
                bedTurnBuffer = ?, vitalalertcheck = ?,
                sunTo1 = ?, sunFrom3 = ?, monTo1 = ?, monFrom3 = ?,
                tuesTo1 = ?, tuesFrom3 = ?, wedTo1 = ?, wedFrom3 = ?,
                thursTo1 = ?, thursFrom3 = ?, friTo1 = ?, friFrom3 = ?,
                satTo1 = ?, satFrom3 = ?, sunTo3 = ?, monTo3 = ?,
                tuesTo3 = ?, wedTo3 = ?, thursTo3 = ?, friTo3 = ?,
                satTo3 = ?, sunFrom1 = ?, monFrom1 = ?, tuesFrom1 = ?,
                wedFrom1 = ?, thursFrom1 = ?, friFrom1 = ?, satFrom1 = ?,
                sleep = ?, wakeUp = ?, outOfBed = ?, Inbed = ?
                WHERE clientId = ?`;

            await db.execute(updateQuery, [
                thirdpartyPassword, thirdpartyAcct,
                bfstarts, bfends, lunchstarts, lunchends,
                snackStarts, snackEnds, dinnerStarts, dinnerends,
                Medbfstarts, Medbfends, Medlunchstarts, Medlunchends,
                MedsnackStarts, MedsnackEnds, MeddinnerStarts, Meddinnerends,
                bedturnmrngfroms, bedturnmrngtos, bedturnmiddayfroms, bedturnmiddaytos,
                bedturnafternoonfroms, bedturnafternoontos, bedturneveningfroms, bedturneveningtos,
                "", 0,
                sunTo1s, sunTo1s, sunTo1s, sunTo1s, sunTo1s, sunTo1s,
                sunTo1s, sunTo1s, sunTo1s, sunTo1s, sunTo1s, sunTo1s,
                sunTo1s, sunTo1s,
                endTime, endTime, endTime, endTime, endTime, endTime, endTime,
                startTime2, startTime2, startTime2, startTime2, startTime2, startTime2, startTime2,
                sleeps, wakeUps, outOfBeds, inBedBys,
                newClientId
            ]);

            // Consent logic
            const [hccResult]: any = await db.execute('SELECT isConsentRequired FROM homeCareCompany WHERE hccId = ?', [hccId]);
            const isConsentRequired = hccResult.length > 0 && hccResult[0].isConsentRequired == 1;

            if (isConsentRequired) {
                const consentInsertQuery = `INSERT INTO clientConsent (clientId, hccId, isConsentSubmitted) VALUES (?, ?, 0)
                                            ON DUPLICATE KEY UPDATE isConsentSubmitted = 0;`;
                await db.execute(consentInsertQuery, [newClientId, hccId]);
                console.log("Inserted into clientConsent table for clientId:", newClientId);
            }

            res.status(201).json({ message: 'Member added successfully', clientId: newClientId });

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
