// //deviceController.js
// import DeviceStatusService from '../services/deviceStatus.js';
// import PumpData from '../models/PumpData.js';
// import Device from '../models/Device.js';
// import PumpHistoryData from '../models/PumpHistoryData.js';
// import { getMQTTConsumerInstance } from '../services/mqttConsumerManager.js';
// import MQTTClientRegistration from '../models/mqttClientDetails.js';
// import clientRegister from '../models/clientRegister.js';
// import { refreshDeviceCache } from '../services/deviceCache.js';
// import fs from 'fs';
// import path from 'path';
// import FaultyDeviceData from '../models/FaultyDeviceData.js';
// import jwt from 'jsonwebtoken';
// import User from '../models/User.js';

// const deviceStatusService = new DeviceStatusService();

// export const getDeviceStatus = async (req, res) => {
//   try {
//     const { imei } = req.params;
//     const device = await deviceStatusService.getDeviceStatus(imei);

//     if (!device) {
//       return res.status(404).json({ error: 'Device not found' });
//     }

//     res.json(device);
//   } catch (error) {
//     console.error('Error fetching device status:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };


// export const onBoardDevice = async (req, res) => {
//   try {
//     const isBulkImport = Array.isArray(req.body);
//     const devicesToImport = isBulkImport ? req.body : [req.body];
//     const results = [];
//     const errors = [];

//     // Extract token from Authorization header
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//       return res.status(401).json({ message: 'Authorization token required' });
//     }

//     const token = authHeader.replace('Bearer ', '');

//     // Decode the token to get user ID
//     let userId;
//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       userId = decoded.id;
//     } catch (error) {
//       return res.status(401).json({ message: 'Invalid or expired token' });
//     }

//     const userData = await User.findOne({ _id: userId })

//     if (userData?.role === 'admin') {
//       for (const deviceData of devicesToImport) {
//         try {
//           // Validate required fields
//           if (!deviceData.serialNo?.trim()) {
//             throw new Error('serialNo is required');
//           }
//           if (!deviceData.deviceType?.trim()) {
//             throw new Error('deviceType is required');
//           }

//           // Prepare device data with proper null handling
//           let device = {
//             serialNo: deviceData.serialNo.trim(),
//             deviceType: deviceData.deviceType.trim(),
//             imei: deviceData.imei?.trim() || undefined,
//             mobileNumber: deviceData.mobileNumber?.trim() || undefined,
//             simNumber: deviceData.simNumber?.trim() || undefined,
//             parentId: userId || null,
//             status: 'offline',
//             motorStatus: 'off'
//           };

//           // Check for duplicates (only for provided values)
//           const duplicateConditions = [];

//           if (device.imei) duplicateConditions.push({ imei: device.imei });
//           if (device.serialNo) duplicateConditions.push({ serialNo: device.serialNo });
//           if (device.simNumber) duplicateConditions.push({ simNumber: device.simNumber });

//           if (duplicateConditions.length > 0) {
//             const existingDevice = await Device.findOne({
//               $or: duplicateConditions
//             });

//             if (existingDevice) {
//               const duplicateFields = [];
//               if (existingDevice.imei === device.imei) duplicateFields.push('IMEI');
//               if (existingDevice.serialNo === device.serialNo) duplicateFields.push('serialNo');
//               if (existingDevice.simNumber === device.simNumber) duplicateFields.push('simNumber');

//               throw new Error(`Duplicate values found for: ${duplicateFields.join(', ')}`);
//             }
//           }

//           // Create and save device
//           const newDevice = new Device(device);
//           const savedDevice = await newDevice.save();


//           // ***** Live MQTT Subscription after device onboarding *****

//           try {
//             const mqttConsumer = getMQTTConsumerInstance();
//             if (mqttConsumer && typeof mqttConsumer.subscribeDevice === 'function') {
//               await mqttConsumer.subscribeDevice(savedDevice.imei);
//               console.log(`Subscribed IMEI ${savedDevice.imei} to MQTT live listener`);
//             } else {
//               console.warn(`MQTT Consumer instance not ready or subscribeDevice() missing`);
//             }

//           } catch (mqttErr) {
//             console.error(`MQTT subscription failed for ${savedDevice.imei}:`, mqttErr.message);
//           }


//           results.push(savedDevice);
//         } catch (error) {
//           errors.push({
//             device: deviceData,
//             error: error.message
//           });
//         }
//       }

//       // Response handling
//       if (isBulkImport) {
//         const response = {
//           message: 'Bulk import completed',
//           successCount: results.length,
//           errorCount: errors.length,
//           devices: results
//         };
//         if (errors.length) response.errors = errors;
//         res.status(errors.length ? 207 : 201).json(response);
//       } else {
//         if (errors.length) {
//           res.status(400).json({ message: errors[0].error });
//         } else {
//           res.status(201).json({
//             message: 'Device onboarded successfully',
//             device: results[0]
//           });
//         }
//       }
//     } else {
//       res.status(401).json({
//         message: 'Sorry you are not authorised',
//         device: [],
//         success: false
//       });
//     }

//   } catch (error) {
//     console.error('Error in onBoardDevice:', error);
//     res.status(500).json({
//       message: 'Internal server error',
//       error: process.env.NODE_ENV === 'development' ? error.message : undefined
//     });
//   }
// };



// // export const assignDevice = async (req, res) => {
// //   try {
// //     const { deviceIMEI, userId } = req.body;

// //     // Extract token from Authorization header
// //     const authHeader = req.headers.authorization;
// //     if (!authHeader || !authHeader.startsWith('Bearer ')) {
// //       return res.status(401).json({ message: 'Authorization token required' });
// //     }
// //     const token = authHeader.replace('Bearer ', '');
// //     let userLoggedId;
// //     try {
// //       const decoded = jwt.verify(token, process.env.JWT_SECRET);
// //       userLoggedId = decoded.id;
// //     } catch (error) {
// //       return res.status(401).json({ message: 'Invalid or expired token' });
// //     }

// //     if (!deviceIMEI || !userId) {
// //       return res.status(400).json({
// //         success: false,
// //         message: 'Device IMEI and User ID are required'
// //       });
// //     }

// //     const userLoggedData = await User.findOne({ _id: userLoggedId });
// //     if (userLoggedData?.role !== 'admin') {
// //       return res.status(200).json({
// //         success: false,
// //         message: 'Sorry you are not authorised!!',
// //         data: []
// //       });
// //     }

// //     const userData = await User.findOne({ _id: userId });
// //     const existingDevice = await Device.findOne({ imei: deviceIMEI });
// //     if (!existingDevice) {
// //       return res.status(404).json({
// //         success: false,
// //         message: 'Device not found'
// //       });
// //     }

// //     // update Device doc and return updated
// //     const updatedDevice = await Device.findByIdAndUpdate(
// //       existingDevice._id,
// //       {
// //         parentId: userId,
// //         "currentDeviceOwner.userId": userId,
// //         "currentDeviceOwner.userName": userData?.name,
// //         "currentDeviceOwner.role": userData?.role,
// //       },
// //       { new: true }
// //     );

// //     // Re-assign history/faulty/pump data parentId -> so new owner sees old history/faults
// //     try {
// //       const imeiToUpdate = String(deviceIMEI).trim();

// //       await Promise.all([
// //         PumpData.updateMany({ imei: imeiToUpdate }, { $set: { parentId: userId } }),
// //         PumpHistoryData.updateMany({ imei: imeiToUpdate }, { $set: { parentId: userId } }),
// //         FaultyDeviceData.updateMany({ imei: imeiToUpdate }, { $set: { parentId: userId } }),
// //       ]);

// //       console.log(`Re-assigned history/faulty/pumpData for imei=${imeiToUpdate} -> parentId=${userId}`);

// //       // Update MQTTConsumer cache if available so next incoming message uses new parentId immediately
// //       try {
// //         const mqttConsumer = getMQTTConsumerInstance && getMQTTConsumerInstance();
// //         if (mqttConsumer && typeof mqttConsumer.deviceParentMap !== 'undefined') {
// //           mqttConsumer.deviceParentMap.set(imeiToUpdate, userId);
// //           console.log('MQTTConsumer cache updated for', imeiToUpdate);
// //         }
// //       } catch (cacheErr) {
// //         console.warn('Could not update mqttConsumer cache:', cacheErr?.message || cacheErr);
// //       }
// //     } catch (err) {
// //       console.error('Failed to re-assign historical data for device:', err);
// //       // Do not fail assignment on history update failure
// //     }

// //     res.status(200).json({
// //       success: true,
// //       message: 'Device assigned successfully',
// //       data: updatedDevice
// //     });

// //   } catch (error) {
// //     console.error('Error on assign-device route:', error);
// //     if (error.name === 'CastError') {
// //       return res.status(400).json({
// //         success: false,
// //         message: 'Invalid ID format'
// //       });
// //     }
// //     res.status(500).json({
// //       success: false,
// //       message: 'Internal server error',
// //       error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
// //     });
// //   }
// // };


// export const assignDevice = async (req, res) => {
//   try {
//     const { deviceIMEI, userId } = req.body;

//     // Auth
//     const authHeader = req.headers.authorization;
//     if (!authHeader?.startsWith('Bearer ')) {
//       return res.status(401).json({ success: false, message: 'Authorization token required' });
//     }
//     let decoded;
//     try {
//       decoded = jwt.verify(authHeader.replace('Bearer ', ''), process.env.JWT_SECRET);
//     } catch (e) {
//       console.error('JWT verify failed:', e);
//       return res.status(401).json({ success: false, message: 'Invalid token' });
//     }

//   const user = await User.findById(decoded.id);

// if (!user) {
//   return res.status(401).json({ success: false, message: 'User not found' });
// }

// // Allow roles: admin, itadmin, customerUser
// const allowedRoles = ['admin', 'itadmin', 'customerUser'];
// if (!allowedRoles.includes(user.role)) {
//   return res.status(403).json({ success: false, message: 'Not authorized' });
// }

// // If customerUser → he can assign only his own devices
// if (user.role === 'customerUser') {
//   if (String(device.parentId) !== String(user._id)) {
//     return res.status(403).json({
//       success: false,
//       message: "You can assign only your own devices"
//     });
//   }
// }


//     if (!deviceIMEI || !userId) {
//       return res.status(400).json({ success: false, message: 'deviceIMEI & userId required' });
//     }

//     // Find customer (by _id or customerId)
//     let customer = null;
//     if (mongoose.Types.ObjectId.isValid(userId)) {
//       customer = await Customer.findById(userId);
//     }
//     if (!customer) {
//       customer = await Customer.findOne({ customerId: userId });
//     }
//     if (!customer) {
//       console.warn('Customer not found for:', userId);
//       return res.status(404).json({ success: false, message: 'Customer not found' });
//     }

//     // Find device by imei first, fallback to serialNo
//     let device = await Device.findOne({ imei: deviceIMEI });
//     if (!device) device = await Device.findOne({ serialNo: deviceIMEI });
//     if (!device) {
//       console.warn('Device not found for:', deviceIMEI);
//       return res.status(404).json({ success: false, message: 'Device not found' });
//     }

//     // Prepare update values
//     const updateObj = {
//       parentId: customer._id.toString(),
//       currentDeviceCustomer: {
//         CustomerId: customer.customerId ? customer.customerId : customer._id.toString(),
//         CustomerName: customer.customerName || customer.name || null
//       }
//     };

//     // Attempt safe update: try to set fields on the loaded document and save
//     try {
//       device.parentId = updateObj.parentId;
//       device.currentDeviceCustomer = updateObj.currentDeviceCustomer;
//       await device.save(); // this may throw validation error if existing fields are invalid
//       return res.status(200).json({ success: true, message: 'Device assigned successfully', data: device });
//     } catch (saveErr) {
//       // If validation error (or any) occurs, fall back to atomic update without validators
//       console.warn('device.save() failed, falling back to findByIdAndUpdate. Reason:', saveErr && saveErr.message);
//       // log validation errors if present
//       if (saveErr && saveErr.name === 'ValidationError') {
//         console.warn('Validation error details:', saveErr.errors);
//       }

//       const updated = await Device.findByIdAndUpdate(
//         device._id,
//         { $set: updateObj },
//         { new: true, runValidators: false } // disable validators to avoid existing-bad-data failures
//       );

//       return res.status(200).json({
//         success: true,
//         message: 'Device assigned (fallback update) - validation issue detected previously',
//         data: updated
//       });
//     }
//   } catch (err) {
//     console.error('assignDevice ERROR ->', err && err.stack ? err.stack : err);
//     return res.status(500).json({ success: false, message: 'Internal Server Error', error: err.message || String(err) });
//   }
// };




// export const registerMQTTclient = async (req, res) => {
//   try {
//     const { clientName, clientCode, ip, port, devices } = req.body.formData;
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//       return res.status(401).json({ message: 'Authorization token required' });
//     }

//     const token = authHeader.replace('Bearer ', '');

//     // Decode the token to get user ID
//     let userId;
//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       userId = decoded.id;
//     } catch (error) {
//       return res.status(401).json({ message: 'Invalid or expired token' });
//     }

//     // Validate required fields
//     if (!clientName || !clientCode || !ip || !port || !devices || !Array.isArray(devices)) {
//       return res.status(400).json({
//         success: false,
//         message: 'Missing required fields or devices is not an array'
//       });
//     }

//     // Validate and prepare devices array
//     const preparedDevices = [];
//     for (const device of devices) {
//       if (!device.id) {
//         return res.status(400).json({
//           success: false,
//           message: 'Each device must have an id field'
//         });
//       }

//       // Find device by serialNo (assuming device.id is the serialNo)
//       const existingDevice = await Device.findOne({ serialNo: device.id });
//       if (!existingDevice) {
//         return res.status(404).json({
//           success: false,
//           message: `Device with serial number ${device.id} not found`
//         });
//       }

//       preparedDevices.push({
//         deviceId: existingDevice._id, // FIXED
//         deviceRef: existingDevice._id
//       });
//     }

//     // Check if client already exists
//     let existingClient = await MQTTClientRegistration.findOne({ clientCode });

//     if (existingClient) {
//       // Client exists - update the devices array with new devices
//       const existingDeviceIds = existingClient.devices.map(d => d.deviceId.toString());

//       // Filter out devices that are already present
//       const newDevices = preparedDevices.filter(
//         device => !existingDeviceIds.includes(device.deviceId.toString())
//       );

//       if (newDevices.length > 0) {
//         // Add new devices to the existing client
//         existingClient.devices.push(...newDevices);
//         // await existingClient.save();

//         await existingClient.save({ validateBeforeSave: false });

//       }

//       // Populate device references in the response
//       const populatedClient = await MQTTClientRegistration.findById(existingClient._id)
//         .populate('devices.deviceRef');

//       return res.status(200).json({
//         success: true,
//         message: 'Existing client updated with new devices',
//         data: populatedClient
//       });
//     } else {
//       // Client doesn't exist - create new one
//       const newClient = new MQTTClientRegistration({
//         clientName,
//         clientCode,
//         ip,
//         port,
//         parentId: userId,
//         devices: preparedDevices,
//         status: 'active'
//       });

//       // Save to database
//       // const savedClient = await newClient.save();
// const savedClient = await newClient.save({ validateBeforeSave: false });

//       // Populate device references in the response
//       const populatedClient = await MQTTClientRegistration.findById(savedClient._id)
//         .populate('devices.deviceRef');

//       return res.status(201).json({
//         success: true,
//         message: 'MQTT client registered successfully',
//         data: populatedClient
//       });
//     }
//   } catch (error) {
//     console.error('Error registering MQTT client:', error);
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };












// export const registerClientCtrl = async (req, res) => {
//   try {
//     // Extract data from request body
//     const { clientName, clientCode, clientId, ip, port, username, password } = req.body.formData;

//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//       return res.status(401).json({ message: 'Authorization token required' });
//     }

//     const token = authHeader.replace('Bearer ', '');

//     // Decode the token to get user ID
//     let userId;
//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       userId = decoded.id;
//     } catch (error) {
//       return res.status(401).json({ message: 'Invalid or expired token' });
//     }

//     // Check if client with same code or ID already exists
//     const existingClient = await clientRegister.findOne({
//       $or: [{ clientCode }, { clientId }]
//     });

//     if (existingClient) {
//       return res.status(400).json({
//         success: false,
//         message: 'Client with this code or ID already exists',
//         errors: {
//           ...(existingClient.clientCode === clientCode && { clientCode: 'Client code already in use' }),
//           ...(existingClient.clientId === clientId && { clientId: 'Client ID already in use' })
//         }
//       });
//     }

//     // Create new client
//     const newClient = new clientRegister({
//       clientName,
//       clientCode,
//       clientId,
//       ip,
//       port: Number(port),
//       username,
//       parentId: userId,
//       password,
//       status: 'active'
//     });

//     // Save to database (password will be hashed by pre-save hook)
//     await newClient.save();

//     // Return response without password
//     const clientResponse = newClient.toObject();
//     // delete clientResponse.password;

//     return res.status(201).json({
//       success: true,
//       message: 'Client registered successfully',
//       data: clientResponse
//     });

//   } catch (error) {
//     // Handle validation errors
//     if (error.name === 'ValidationError') {
//       const errors = Object.keys(error.errors).reduce((acc, key) => {
//         acc[key] = error.errors[key].message;
//         return acc;
//       }, {});

//       return res.status(400).json({
//         success: false,
//         message: 'Validation failed',
//         errors
//       });
//     }

//     // Handle other errors
//     console.error('Error registering client:', error);
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };

// export const findClientCtrl = async (req, res) => {
//   try {
//     // Extract data from request body
//     const { clientCode } = req.params;

//     // Check if client with same code or ID already exists
//     const existingClient = await clientRegister.findOne({
//       clientCode: clientCode
//     });


//     if (existingClient) {
//       return res.status(200).json({
//         success: true,
//         message: 'Client Found!',
//         data: existingClient
//       });
//     } else {
//       return res.status(200).json({
//         success: false,
//         message: 'Client with this code or ID do not exists',
//       });
//     }

//   } catch (error) {
//     // Handle validation errors
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };

// export const getClientDetails = async (req, res) => {
//   try {
//     const { IMEI_No, Mobile_No, Sim_No, Serial_No } = req.body;

//     // 1. First find device by serial number only
//     const device = await Device.findOne({ serialNo: Serial_No });

//     if (!device) {
//       return res.status(200).json({
//         success: false,
//         message: 'Device not found with this serial number',
//       });
//     }

//     // 2. Update device fields if new values are provided
//     const updates = {};
//     if (IMEI_No) updates.imei = IMEI_No;
//     if (Mobile_No) updates.mobileNumber = Mobile_No;
//     if (Sim_No) updates.simNumber = Sim_No;

//     if (Object.keys(updates).length > 0) {
//       await Device.findByIdAndUpdate(device._id, updates);
//     }

//     // 3. Find MQTT client details
//     const mqttClientDetails = await MQTTClientRegistration.findOne({
//       "devices.deviceRef": device._id
//     }).select('clientCode');

//     if (!mqttClientDetails) {
//       return res.status(200).json({
//         success: false,
//         message: 'MQTT client not found for this device',
//       });
//     }

//     // 4. Get full client details
//     const clientData = await clientRegister.findOne({
//       clientCode: mqttClientDetails.clientCode
//     }).select("clientId username ip port password -_id");

//     if (clientData) {
//       return res.status(200).json(clientData);
//     } else {
//       return res.status(200).json({
//         success: false,
//         message: 'Client details not found',
//       });
//     }

//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message
//     });
//   }
// };

// export const mqttfreqControl = async (req, res) => {
//   let { imei, frequency, deviceData } = req.body;
//   if (deviceData === undefined) {
//     deviceData = req.body
//   }
//   try {
//     const mqttConsumer = getMQTTConsumerInstance();
//     mqttConsumer.sendOnDemandRequest(imei, frequency, deviceData, 'realtime');
//     res.status(200).json({ success: true });
//   } catch (error) {
//     res.status(500).json({ success: false, error: error.message });
//   }
// };

// export const removeMqttfreqControl = async (req, res) => {
//   const { imei } = req.body;

//   try {
//     const mqttConsumer = getMQTTConsumerInstance();
//     mqttConsumer.stopPublishing(imei);
//     res.status(200).json({ success: true, message: "Publish stopped successfully!" });
//   } catch (error) {
//     res.status(500).json({ success: false, error: error.message });
//   }
// };

// export const getAllDevicesStatus = async (req, res) => {
//   try {
//     // Extract token from Authorization header
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//       return res.status(401).json({ message: 'Authorization token required' });
//     }

//     const token = authHeader.replace('Bearer ', '');

//     // Decode the token to get user ID
//     let userId;
//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       userId = decoded.id;
//     } catch (error) {
//       return res.status(401).json({ message: 'Invalid or expired token' });
//     }

//     let userLoggedId;

//     const user = await User.findById(userId);
//     if (user && user?.role !== 'admin') {
//       userLoggedId = userId
//     }

//     const devices = await deviceStatusService.getAllDevicesStatus(userLoggedId);
//     res.json(devices);
//   } catch (error) {
//     console.error('Error fetching all devices status:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };

// export const getAllDevicesList = async (req, res) => {
//   try {
//     const {
//       page = 1,
//       limit = 10,
//       imei = '',
//       startDate,
//       endDate
//     } = req.query;

//     const matchStage = {};

//     // Extract token from Authorization header
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//       return res.status(401).json({ message: 'Authorization token required' });
//     }

//     const token = authHeader.replace('Bearer ', '');

//     // Decode the token to get user ID
//     let userId;
//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       userId = decoded.id;
//     } catch (error) {
//       return res.status(401).json({ message: 'Invalid or expired token' });
//     }

//     const user = await User.findById(userId);
//     if (user && user?.role !== 'admin') {
//       matchStage.parentId = userId
//     }

//     // IMEI filter - ensure it's a string and trim whitespace
//     if (imei && typeof imei === 'string') {
//       const cleanImei = imei.trim();
//       if (cleanImei) {
//         matchStage.$or = [
//           { imei: { $regex: cleanImei, $options: 'i' } },
//           { serialNo: { $regex: cleanImei, $options: 'i' } }
//         ];
//       }
//     }

//     // Date filter - ensure dates are valid
//     if (startDate && endDate) {
//       const start = new Date(startDate);
//       const end = new Date(endDate);

//       // Add one day to end date to include the entire end day
//       end.setDate(end.getDate() + 1);

//       if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
//         matchStage.createdAt = {
//           $gte: start,
//           $lte: end
//         };
//       }
//     } else if (startDate) {
//       const start = new Date(startDate);
//       if (!isNaN(start.getTime())) {
//         matchStage.createdAt = { $gte: start };
//       }
//     } else if (endDate) {
//       const end = new Date(endDate);
//       // Add one day to end date to include the entire end day
//       end.setDate(end.getDate() + 1);
//       if (!isNaN(end.getTime())) {
//         matchStage.createdAt = { $lte: end };
//       }
//     }

//     const skip = (parseInt(page) - 1) * parseInt(limit);
//     const pageLimit = parseInt(limit);


//     // Aggregation pipeline
//     const pipeline = [
//       { $match: matchStage },
//       { $sort: { createdAt: -1 } },
//       {
//         $facet: {
//           data: [
//             { $skip: skip },
//             { $limit: pageLimit },
//             { $project: { __v: 0 } } // Exclude version key
//           ],
//           imeis: [
//             { $group: { _id: null, imeis: { $addToSet: "$imei" } } },
//             { $project: { _id: 0 } }
//           ],
//           totalCount: [
//             { $count: 'count' }
//           ]
//         }
//       },
//       { $unwind: "$totalCount" },
//       { $unwind: "$imeis" }
//     ];

//     const [result] = await Device.aggregate(pipeline);

//     const devices = result?.data || [];
//     const imeis = result?.imeis?.imeis || [];
//     const totalItems = result?.totalCount?.count || 0;

//     res.json({
//       imeis,
//       data: devices,
//       totalPages: Math.ceil(totalItems / pageLimit),
//       currentPage: parseInt(page),
//       totalItems
//     });
//   } catch (error) {
//     console.error('Error fetching devices with aggregation:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };

// export const getAllFaultyDevicesList = async (req, res) => {
//   try {
//     const {
//       page = 1,
//       limit = 10,
//       imei = '',
//       startDate,
//       endDate
//     } = req.query;

//     const matchStage = {};
//     // Extract token from Authorization header
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//       return res.status(401).json({ message: 'Authorization token required' });
//     }

//     const token = authHeader.replace('Bearer ', '');

//     // Decode the token to get user ID
//     let userId;
//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       userId = decoded.id;
//     } catch (error) {
//       return res.status(401).json({ message: 'Invalid or expired token' });
//     }

//     const user = await User.findById(userId);
//     if (user && user?.role !== 'admin') {
//       matchStage.parentId = userId
//     }

//     // IMEI filter
//     if (imei && typeof imei === 'string') {
//       const cleanImei = imei.trim();
//       if (cleanImei) {
//         matchStage.$or = [
//           { imei: { $regex: cleanImei, $options: 'i' } },
//           { serialNo: { $regex: cleanImei, $options: 'i' } }
//         ];
//       }
//     }

//     // Date filter
//     if (startDate && endDate) {
//       const start = new Date(startDate);
//       const end = new Date(endDate);
//       end.setDate(end.getDate() + 1);

//       if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
//         matchStage.createdAt = { $gte: start, $lte: end };
//       }
//     } else if (startDate) {
//       const start = new Date(startDate);
//       if (!isNaN(start.getTime())) {
//         matchStage.createdAt = { $gte: start };
//       }
//     } else if (endDate) {
//       const end = new Date(endDate);
//       end.setDate(end.getDate() + 1);
//       if (!isNaN(end.getTime())) {
//         matchStage.createdAt = { $lte: end };
//       }
//     }

//     const skip = (parseInt(page) - 1) * parseInt(limit);
//     const pageLimit = parseInt(limit);

//     // Enhanced aggregation pipeline with lookup for serial numbers
//     const pipeline = [
//       { $match: matchStage },
//       { $sort: { createdAt: -1 } },
//       {
//         $lookup: {
//           from: 'devices', // Make sure this matches your Device collection name
//           localField: 'imei',
//           foreignField: 'imei',
//           as: 'deviceInfo'
//         }
//       },
//       {
//         $addFields: {
//           serialNo: {
//             $ifNull: [
//               { $arrayElemAt: ['$deviceInfo.serialNo', 0] },
//               'N/A'
//             ]
//           }
//         }
//       },
//       {
//         $facet: {
//           data: [
//             { $skip: skip },
//             { $limit: pageLimit },
//             { $project: { __v: 0, deviceInfo: 0 } } // Exclude unwanted fields
//           ],
//           imeis: [
//             { $group: { _id: null, imeis: { $addToSet: "$imei" } } },
//             { $project: { _id: 0 } }
//           ],
//           totalCount: [
//             { $count: 'count' }
//           ]
//         }
//       },
//       { $unwind: { path: "$totalCount", preserveNullAndEmptyArrays: true } },
//       { $unwind: { path: "$imeis", preserveNullAndEmptyArrays: true } }
//     ];

//     const [result] = await FaultyDeviceData.aggregate(pipeline);

//     const devices = result?.data || [];
//     const imeis = result?.imeis?.imeis || [];
//     const totalItems = result?.totalCount?.count || 0;

//     // Get serial numbers for IMEI list
//     let imeiSerialList = [];
//     if (imeis.length > 0) {
//       const deviceDocs = await Device.find(
//         { imei: { $in: imeis } },
//         { imei: 1, serialNo: 1, _id: 0 }
//       );

//       imeiSerialList = deviceDocs.map(device => ({
//         imei: device.imei,
//         serialNo: device.serialNo || 'N/A'
//       }));
//     }

//     res.json({
//       imeis: imeiSerialList,
//       data: devices,
//       totalPages: Math.ceil(totalItems / pageLimit),
//       currentPage: parseInt(page),
//       totalItems
//     });
//   } catch (error) {
//     console.error('Error fetching faulty devices with aggregation:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };

// export const getPumpHistoryData = async (req, res) => {
//   try {
//     const { search, startDate, endDate, page = 1, limit = 500 } = req.query;

//     const query = {};

//     // Extract token from Authorization header
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//       return res.status(401).json({ message: 'Authorization token required' });
//     }

//     const token = authHeader.replace('Bearer ', '');

//     // Decode the token to get user ID
//     let userId;
//     try {
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       userId = decoded.id;
//     } catch (error) {
//       return res.status(401).json({ message: 'Invalid or expired token' });
//     }

//     const user = await User.findById(userId);
//     if (user && user?.role !== 'admin') {
//       query.parentId = userId
//     }

//     if (search) {
//       query.$or = [
//         { "payload.IMEI": search },
//         { "payload.ASN_11": { $regex: search, $options: 'i' } } // Case insensitive partial match
//       ];
//     }

//     // Date filter using createdAt field
//     if (startDate && endDate) {
//       query.createdAt = {
//         $gte: new Date(startDate),
//         $lte: new Date(endDate)
//       };
//     }

//     // Convert page and limit to numbers
//     const pageNumber = parseInt(page);
//     const limitNumber = parseInt(limit);
//     const skip = (pageNumber - 1) * limitNumber;

//     // Get total count for pagination metadata
//     const total = await PumpHistoryData.countDocuments(query);

//     const history = await PumpHistoryData.find(query)
//       .sort({ createdAt: -1 })  // Sorting by createdAt in descending order
//       .skip(skip)
//       .limit(limitNumber);

//     res.json({
//       data: history,
//       pagination: {
//         total,
//         page: pageNumber,
//         limit: limitNumber,
//         totalPages: Math.ceil(total / limitNumber),
//         hasNextPage: pageNumber * limitNumber < total,
//         hasPreviousPage: pageNumber > 1
//       }
//     });
//   } catch (error) {
//     console.error('Error fetching getPumpHistoryData-->>:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };



// export const getDeviceHistory = async (req, res) => {
//   try {
//     const { imei } = req.params;
//     const { from, to } = req.query;

//     const query = { imei };

//     if (from && to) {
//       query.timestamp = {
//         $gte: new Date(from),
//         $lte: new Date(to)
//       };
//     }

//     // console.log("imei-->",imei,typeof imei);

//     const latestData = await PumpData.findOne({ imei: imei })
//       .sort({ timestamp: -1 })
//       .lean();


//     if (!latestData) {
//       return res.status(404).json({
//         error: 'No data found for this device' + (from && to ? ' in the specified date range' : ''),
//         data: [] // Return empty array to maintain consistent structure
//       });
//     }

//     res.json([latestData]);

//   } catch (error) {
//     console.error('Error fetching device history-->>:', error);
//     res.status(500).json({
//       error: 'Internal server error',
//       data: [] // Maintain array format even in error responses
//     });
//   }
// };

// export const getSingleDeviceData = async (req, res) => {
//   try {
//     const { imei } = req.params;

//     const deviceData = await Device.findOne({ imei: imei })

//     if (!deviceData) {
//       return res.status(404).json({
//         error: 'No Device Found with this imei number',
//         data: [] // Return empty array to maintain consistent structure
//       });
//     }

//     res.status(200).json({
//       message: "device data fetch succcessfully",
//       data: deviceData,
//     });

//   } catch (error) {
//     console.error('Error fetching device history-->>:', error);
//     res.status(500).json({
//       error: 'Internal server error',
//       data: [] // Maintain array format even in error responses
//     });
//   }
// };












// devicecontroller.js

import DeviceStatusService from '../services/deviceStatus.js';
import PumpData from '../models/PumpData.js';
import Device from '../models/Device.js';
import PumpHistoryData from '../models/PumpHistoryData.js';
import { getMQTTConsumerInstance } from '../services/mqttConsumerManager.js';
import MQTTClientRegistration from '../models/mqttClientDetails.js';
import MQTTClientDetails from '../models/mqttClientDetails.js';
import clientRegister from '../models/clientRegister.js';
import { refreshDeviceCache } from '../services/deviceCache.js';
import fs from 'fs';
import path from 'path';
import FaultyDeviceData from '../models/FaultyDeviceData.js';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import mongoose from 'mongoose';
import Tps from '../models/TpsData.js';
import CustomerUser from "../models/CustomerUser.js";
import { otaState } from "./otaController.js";
// import DeviceVersionConfig from "../models/DeviceVersionConfig.js";


const deviceStatusService = new DeviceStatusService();

export const getDeviceStatus = async (req, res) => {
  try {
    const { imei } = req.params;
    const device = await deviceStatusService.getDeviceStatus(imei);

    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }

    res.json(device);
  } catch (error) {
    console.error('Error fetching device status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
export const onBoardDevice = async (req, res) => {
  try {
    const isBulkImport = Array.isArray(req.body);
    const devicesToImport = isBulkImport ? req.body : [req.body];

    const results = [];
    const errors = [];

    /* ================= AUTH TOKEN ================= */
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization token required",
      });
    }

    const token = authHeader.replace("Bearer ", "");

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    const { id: userId, adminId, userName, role } = decoded;

    /* ================= ROLE VALIDATION (TOKEN BASED) ================= */
    const tokenRole = String(role || "").toLowerCase();

    if (!["admin", "itadmin"].includes(tokenRole)) {
      return res.status(403).json({
        success: false,
        message: "Sorry you are not authorised",
      });
    }

    /* ================= IMPORT LOOP ================= */
    for (const deviceData of devicesToImport) {
      try {

        // ROLE SAFETY: customerId only admin / itAdmin
        if (deviceData.customerId && !["admin", "itadmin"].includes(tokenRole)) {
          throw new Error("Not allowed to assign customer");
        }

        /* ---------- Required fields ---------- */
        if (!deviceData.serialNo?.trim()) {
          throw new Error("serialNo is required");
        }

        if (!deviceData.deviceType?.trim()) {
          throw new Error("deviceType is required");
        }




        /* ---------- OWNER LOGIC ---------- */
        let currentDeviceOwner = null;

        //  Admin → auto owner
        //  IT Admin → owner = null
        if (tokenRole === "admin") {
          currentDeviceOwner = {
            ownerId: adminId,
            ownerName: userName,
          };
        }

        /* ---------- CUSTOMER LOGIC ---------- */
        let currentDeviceCustomer = null;
        let parentId = userId; // default

        if (deviceData.customerId) {
          const customer = await CustomerUser.findOne({
            customerId: deviceData.customerId,
          }).lean();

          if (!customer) {
            throw new Error("Invalid customerId");
          }

          currentDeviceCustomer = {
            CustomerId: customer.customerId,
            CustomerName: customer.customerName,
          };

          //  Device now belongs to customer
          parentId = customer.customerId;
        }


        /* ---------- Device Object ---------- */


        const device = {
          serialNo: deviceData.serialNo.trim(),
          deviceType: deviceData.deviceType.trim(),
          imei: deviceData.imei?.trim() || undefined,
          mobileNumber: deviceData.mobileNumber?.trim() || undefined,
          simNumber: deviceData.simNumber?.trim() || undefined,

          // ✅ CUSTOMER OR ADMIN
          parentId,
          currentDeviceCustomer,

          status: "offline",
          motorStatus: "off",

          currentDeviceOwner,
          ServerIndex: 1,
        };


        /* ---------- Duplicate Check ---------- */
        const duplicateConditions = [];

        if (device.serialNo) duplicateConditions.push({ serialNo: device.serialNo });
        if (device.imei) duplicateConditions.push({ imei: device.imei });
        if (device.simNumber) duplicateConditions.push({ simNumber: device.simNumber });

        if (duplicateConditions.length > 0) {
          const existing = await Device.findOne({ $or: duplicateConditions });

          if (existing) {
            const dup = [];
            if (existing.serialNo === device.serialNo) dup.push("serialNo");
            if (existing.imei === device.imei) dup.push("imei");
            if (existing.simNumber === device.simNumber) dup.push("simNumber");

            throw new Error(`Duplicate value found for: ${dup.join(", ")}`);
          }
        }

        /* ---------- Save Device ---------- */
        const savedDevice = await new Device(device).save();

        /* ---------- MQTT Subscribe (non-blocking) ---------- */
        try {
          const mqttConsumer = getMQTTConsumerInstance();
          if (mqttConsumer?.subscribeDevice && savedDevice.imei) {
            // await mqttConsumer.subscribeDevice(savedDevice.imei);
            await mqttConsumer.subscribeToDevice(savedDevice.imei);
            console.log(`MQTT subscribed for IMEI: ${savedDevice.imei}`);
          }
        } catch (mqttErr) {
          console.error(
            `MQTT subscription failed (${savedDevice.imei})`,
            mqttErr.message
          );
        }

        results.push(savedDevice);
      } catch (err) {
        errors.push({
          device: deviceData,
          error: err.message,
        });
      }
    }

    /* ================= RESPONSE ================= */
    if (isBulkImport) {
      return res.status(errors.length ? 207 : 201).json({
        success: true,
        message: "Bulk import completed",
        successCount: results.length,
        errorCount: errors.length,
        devices: results,
        errors: errors.length ? errors : undefined,
      });
    }

    if (errors.length) {
      return res.status(400).json({
        success: false,
        message: errors[0].error,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Device onboarded successfully",
      device: results[0],
    });
  } catch (error) {
    console.error("onBoardDevice error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};
function looksLikeObjectId(s) {
  return typeof s === 'string' && /^[0-9a-fA-F]{24}$/.test(s);
}
export const registerMQTTclient = async (req, res) => {
  try {
    const { clientName, clientCode, ip, port, devices } = req.body.formData || {};

    /* ---------------- AUTH ---------------- */
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authorization token required' });
    }

    const token = authHeader.replace('Bearer ', '');
    let userId;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.id;
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    /* ---------------- BASIC VALIDATION ---------------- */
    if (!clientName || !clientCode || !ip || !port || !Array.isArray(devices)) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields or devices must be array'
      });
    }

    /* ---------------- DEVICE NORMALIZATION ---------------- */
    const preparedDevices = [];
    const errors = [];

    for (let i = 0; i < devices.length; i++) {
      const incoming = devices[i];
      const raw = (incoming.id || incoming.deviceId || incoming.serialNo || '').toString().trim();

      if (!raw) {
        errors.push(`device at index ${i} missing id/serial`);
        continue;
      }

      let deviceDoc = null;

      // try by _id
      if (looksLikeObjectId(raw)) {
        try {
          deviceDoc = await Device.findById(raw);
        } catch (_) {
          deviceDoc = null;
        }
      }

      // try by serialNo
      if (!deviceDoc) {
        deviceDoc = await Device.findOne({ serialNo: raw });
      }

      // try deviceRef if provided
      if (!deviceDoc && incoming.deviceRef && looksLikeObjectId(String(incoming.deviceRef))) {
        try {
          deviceDoc = await Device.findById(incoming.deviceRef);
        } catch (_) {
          deviceDoc = null;
        }
      }

      if (!deviceDoc) {
        errors.push(`device not found for incoming id '${raw}' at index ${i}`);
        continue;
      }

      preparedDevices.push({
        deviceId: deviceDoc.serialNo,
        deviceRef: deviceDoc._id
      });
    }

    /* ❗ IMPORTANT CHANGE */
    // Agar ek bhi valid device nahi mila → FAIL
    if (preparedDevices.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid devices found',
        errors
      });
    }

    /* ---------------- REMOVE DUPLICATES IN INCOMING PAYLOAD ---------------- */
    const uniquePrepared = [];
    const seenRefs = new Set();
    const seenDeviceIds = new Set();

    for (const pd of preparedDevices) {
      const refKey = String(pd.deviceRef || '').trim();
      const devKey = String(pd.deviceId || '').trim();

      if ((refKey && seenRefs.has(refKey)) || (devKey && seenDeviceIds.has(devKey))) {
        continue;
      }

      if (refKey) seenRefs.add(refKey);
      if (devKey) seenDeviceIds.add(devKey);
      uniquePrepared.push(pd);
    }

    /* ---------------- EXISTING CLIENT ---------------- */
    const existing = await MQTTClientDetails.findOne({ clientCode });

    if (existing) {
      // Safely extract clean ObjectId string whether populated document or raw ObjectId
      const extractRefId = (ref) => {
        if (!ref) return '';
        if (typeof ref === 'object' && ref._id) return String(ref._id).trim();
        const str = String(ref).trim();
        return str === '[object Object]' ? '' : str;
      };

      // Combine existing devices with incoming devices
      const allDevices = [
        ...(existing.devices || []).map((d) => ({
          deviceId: String(d.deviceId || '').trim(),
          deviceRef: extractRefId(d.deviceRef),
        })),
        ...uniquePrepared.map((p) => ({
          deviceId: String(p.deviceId || '').trim(),
          deviceRef: extractRefId(p.deviceRef),
        })),
      ];

      // Deduplicate devices by both deviceRef and deviceId
      const dedupedDevices = [];
      const existingSeenRefs = new Set();
      const existingSeenDevIds = new Set();

      for (const d of allDevices) {
        const refKey = d.deviceRef;
        const devKey = d.deviceId;

        if (!refKey && !devKey) continue;

        if ((refKey && existingSeenRefs.has(refKey)) || (devKey && existingSeenDevIds.has(devKey))) {
          continue;
        }

        if (refKey) existingSeenRefs.add(refKey);
        if (devKey) existingSeenDevIds.add(devKey);

        dedupedDevices.push({
          deviceId: devKey,
          deviceRef: refKey,
        });
      }

      const prevCount = (existing.devices || []).length;
      const countChanged = dedupedDevices.length !== prevCount;

      const updateFields = {
        devices: dedupedDevices,
        ...(clientName && { clientName }),
        ...(ip && { ip }),
        ...(port && { port: Number(port) }),
      };

      const updated = await MQTTClientDetails.findByIdAndUpdate(
        existing._id,
        { $set: updateFields },
        { new: true }
      ).populate('devices.deviceRef');

      return res.status(200).json({
        success: true,
        message: countChanged ? 'Existing client updated' : 'No new devices to add',
        warnings: errors,
        data: updated,
      });
    }

    /* ---------------- NEW CLIENT ---------------- */
    const newClient = new MQTTClientDetails({
      clientName,
      clientCode,
      ip,
      port,
      parentId: userId || null,
      devices: uniquePrepared,
      status: 'active'
    });

    const saved = await newClient.save();
    const populated = await MQTTClientDetails.findById(saved._id)
      .populate('devices.deviceRef');

    return res.status(201).json({
      success: true,
      message: 'MQTT client registered',
      warnings: errors,        //  invalid devices list
      data: populated
    });

  } catch (error) {
    console.error('registerMQTTclient error:', error);

    if (error.name === 'ValidationError') {
      const details = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        details
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};
export const registerClientCtrl = async (req, res) => {
  try {
    // Extract data from request body
    const { clientName, clientCode, clientId, ip, port, username, password } = req.body.formData;

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token required' });
    }

    const token = authHeader.replace('Bearer ', '');

    // Decode the token to get user ID
    let userId;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.id;
    } catch (error) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    // Check if client with same code or ID already exists
    const existingClient = await clientRegister.findOne({
      $or: [{ clientCode }, { clientId }]
    });

    if (existingClient) {
      return res.status(400).json({
        success: false,
        message: 'Client with this code or ID already exists',
        errors: {
          ...(existingClient.clientCode === clientCode && { clientCode: 'Client code already in use' }),
          ...(existingClient.clientId === clientId && { clientId: 'Client ID already in use' })
        }
      });
    }

    // Create new client
    const newClient = new clientRegister({
      clientName,
      clientCode,
      clientId,
      ip,
      port: Number(port),
      username,
      parentId: userId,
      password,
      status: 'active'
    });

    // Save to database (password will be hashed by pre-save hook)
    await newClient.save();

    // Return response without password
    const clientResponse = newClient.toObject();
    // delete clientResponse.password;

    return res.status(201).json({
      success: true,
      message: 'Client registered successfully',
      data: clientResponse
    });

  } catch (error) {
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.keys(error.errors).reduce((acc, key) => {
        acc[key] = error.errors[key].message;
        return acc;
      }, {});

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Handle other errors
    console.error('Error registering client:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};
export const findClientCtrl = async (req, res) => {
  try {
    // Extract data from request body
    const { clientCode } = req.params;

    // Check if client with same code or ID already exists
    const existingClient = await clientRegister.findOne({
      clientCode: clientCode
    });


    if (existingClient) {
      return res.status(200).json({
        success: true,
        message: 'Client Found!',
        data: existingClient
      });
    } else {
      return res.status(200).json({
        success: false,
        message: 'Client with this code or ID do not exists',
      });
    }

  } catch (error) {
    // Handle validation errors
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};
export const getClientDetails = async (req, res) => {
  try {
    // const { IMEI_No, Serial_No } = req.body;
    const { IMEI_No, Mobile_No, Sim_No, } = req.body;

    /* ------------------  Find Device (Serial only) ------------------ */
    const device = await Device.findOne({ imei: IMEI_No });

    if (!device) {
      return res.status(200).json({
        success: false,
        message: 'Device not found with this IMEI number',
      });
    }

    /* ------------------  Update Device fields ------------------ */
    const updates = {};
    // if (IMEI_No) updates.imei = IMEI_No;
    if (Mobile_No) updates.mobileNumber = Mobile_No;
    if (Sim_No) updates.simNumber = Sim_No;

    if (Object.keys(updates).length > 0) {
      await Device.findByIdAndUpdate(device._id, updates);
    }

    /* ------------------ server Index DETAILS ------------------ */

    let ServerIndex = 1;
    if (device && [1, 2, 3].includes(Number(device.ServerIndex))) {
      ServerIndex = Number(device.ServerIndex);
    } else {
      ServerIndex = 1;
    }

    /* ------------------  PRIMARY MQTT DETAILS ------------------ */
    let primary = null;
    const mqttClientDetails = await MQTTClientRegistration.findOne({
      "devices.deviceRef": device._id
    }).select('clientCode');
    if (mqttClientDetails) {
      const clientData = await clientRegister.findOne({
        clientCode: mqttClientDetails.clientCode
      }).select("clientId username ip port password -_id");

      if (clientData) {
        primary = {
          clientId: clientData.clientId,
          username: clientData.username,
          password: clientData.password,
          ip: clientData.ip,
          port: clientData.port,
        };
      }
    }

    /* ------------------  TPS MQTT DETAILS ------------------ */

    let tps = null;
    const effectiveImei = IMEI_No || device.imei;
    const tpsDoc = await Tps.findOne({
      $or: [
        { imei1: effectiveImei },
        // { serialno1: device.serialNo }
      ]
    }).lean();
    if (tpsDoc) {
      tps = {
        clientId: tpsDoc.clientID1,
        username: tpsDoc.username1,
        password: tpsDoc.password1,
        ip: tpsDoc.host1,
        port: tpsDoc.port1,
      };
    }

    /* ------------------  Final Unified Response ------------------ */
    // return res.status(200).json({
    //   ServerIndex,
    //   primary: primary ?? { clientId: "NULL" },
    //   tps: tps ?? { clientId: "NULL" },
    // });
    /* ------------------  Final Unified Response ------------------ */

    let response = {
      ServerIndex,
    };
    if (ServerIndex === 1) {
      // Server 1 → only PRIMARY
      response.primary = primary ?? { clientId: "NULL" };
    }
    if (ServerIndex === 2) {
      // Server 2 → only TPS
      response.tps = tps ?? { clientId: "NULL" };
    }
    if (ServerIndex === 3) {
      // Server 3 → PRIMARY + TPS
      response.primary = primary ?? { clientId: "NULL" };
      response.tps = tps ?? { clientId: "NULL" };
    }
    return res.status(200).json(response);

  } catch (error) {
    console.error('getClientDetails error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};
export const mqttfreqControl = async (req, res) => {
  let { imei, frequency, deviceData } = req.body;
  if (deviceData === undefined) {
    deviceData = req.body
  }
  try {
    const mqttConsumer = getMQTTConsumerInstance();
    mqttConsumer.sendOnDemandRequest(imei, frequency, deviceData, 'realtime');
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
export const readConfigParam = async (req, res) => {
  let { imei, frequency, deviceData } = req.body;
  if (deviceData === undefined) {
    deviceData = req.body;
  }
  try {
    const mqttConsumer = getMQTTConsumerInstance();
    mqttConsumer.sendOnDemandRequest(imei, frequency || 0, deviceData, 'realtime');
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
export const removeMqttfreqControl = async (req, res) => {
  const { imei } = req.body;

  try {
    const mqttConsumer = getMQTTConsumerInstance();
    mqttConsumer.stopPublishing(imei);
    res.status(200).json({ success: true, message: "Publish stopped successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
export const getAllDevicesStatus = async (req, res) => {
  try {
    let user = req.user;

    if (!user) {
      const token = req.headers.authorization?.replace("Bearer ", "");
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      user = {
        role: decoded.role,
        adminType: decoded.adminType,
        adminId: decoded.adminId,
        customerId: decoded.customerId,
      };
    }

    const role = String(user.role).toLowerCase();
    const adminType = String(user.adminType || "").toLowerCase();

    let filter = null;

    if (role === "itadmin" || role === "superadmin") {
      filter = null; // ALL
    }

    else if (role === "admin") {
      filter = { ownerId: user.adminId };
    }

    else if (role === "customer" || role === "customeruser") {
      filter = { customerId: user.customerId };
    }

    else {
      filter = { ownerId: user.adminId };
    }

    const devices = await deviceStatusService.getAllDevicesStatus(filter);

    return res.json({
      success: true,
      total: devices.length,
      data: devices,
    });

  } catch (error) {
    console.error("❌ DEVICE STATUS ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const getAllDevicesList = async (req, res) => {
  try {
    /* ---------- PAGINATION ---------- */

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const skip = (page - 1) * limit;

    /* ---------- AUTH ---------- */
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token required" });
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const { role, adminId, customerId } = decoded;
    const tokenRole = String(role).toLowerCase();

    /* ---------- MATCH ---------- */
    const matchStage = {};

    //  FINAL VISIBILITY LOGIC
    if (tokenRole === "admin") {
      // owner login
      matchStage["currentDeviceOwner.ownerId"] = adminId;
    }

    if (tokenRole === "customeruser") {
      matchStage["currentDeviceCustomer.CustomerId"] = customerId;
    }

    // itAdmin → NO FILTER (all devices)

    /* ---------- SEARCH ---------- */
    if (req.query.imei?.trim()) {
      const s = req.query.imei.trim();
      matchStage.$or = [
        { imei: { $regex: s, $options: "i" } },
        { serialNo: { $regex: s, $options: "i" } },
      ];
    }
    /* ---------- CUSTOMER NAME SEARCH k --------- */

    // Agar URL me ?customerName=xyz aaya hai
    const customer =
      req.query.customerName?.trim() ||
      req.query.CustomerName?.trim();

    if (customer) {
      console.log("Customer Search =", customer);

      const check = await Device.findOne({
        "currentDeviceCustomer.CustomerName": {
          $regex: customer,
          $options: "i",
        },
      });

      console.log(
        "CHECK RESULT =",
        JSON.stringify(check?.currentDeviceCustomer, null, 2)
      );

      console.log("CHECK FULL =", check);

      matchStage["currentDeviceCustomer.CustomerName"] = {
        $regex: customer,
        $options: "i",
      };

      console.log("MatchStage =", matchStage);
    }
    /* ---------- SALE STATUS FILTER ---------- */

    const saleStatus = req.query.saleStatus?.trim().toLowerCase();

    if (saleStatus === "sold") {
      matchStage["currentDeviceCustomer.CustomerId"] = {
        $exists: true,
        $ne: null,
      };
    }

    if (saleStatus === "unsold") {
      matchStage["currentDeviceCustomer.CustomerId"] = null;
    }

    console.log("Sale Status =", saleStatus);
    console.log("MatchStage =", JSON.stringify(matchStage, null, 2));
    /* ---------- AGGREGATION k ---------- */
    const pipeline = [
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limit }],
          totalCount: [{ $count: "count" }],
        },
      },
    ];
    console.log("MATCH =", JSON.stringify(matchStage, null, 2));

    const check = await Device.findOne({});
    console.log(
      "FIRST DEVICE =",
      JSON.stringify(check.currentDeviceCustomer, null, 2)
    );
    const [result] = await Device.aggregate(pipeline);
    const data = result?.data || [];

    const totalItems = result?.totalCount?.[0]?.count || 0;

    return res.json({
      success: true,
      data,
      pagination: {
        currentPage: page,
        limit,
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
      },
    });
  } catch (err) {
    console.error("Device list error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
// export const getAllDevicesList = async (req, res) => {
//   try {
//     /* ---------- PAGINATION ---------- */

//     const page = Math.max(parseInt(req.query.page) || 1, 1);
//     const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
//     const skip = (page - 1) * limit;

//     /* ---------- AUTH ---------- */
//     const authHeader = req.headers.authorization;
//     if (!authHeader?.startsWith("Bearer ")) {
//       return res.status(401).json({ message: "Token required" });
//     }

//     const token = authHeader.replace("Bearer ", "");
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     const { role, adminId, customerId } = decoded;
//     const tokenRole = String(role).toLowerCase();

//     /* ---------- MATCH ---------- */
//     const matchStage = {};

//     //  FINAL VISIBILITY LOGIC
//     if (tokenRole === "admin") {
//       // owner login
//       matchStage["currentDeviceOwner.ownerId"] = adminId;
//     }

//     if (tokenRole === "customeruser") {
//       matchStage["currentDeviceCustomer.CustomerId"] = customerId;
//     }

//     // itAdmin → NO FILTER (all devices)

//     /* ---------- SEARCH ---------- */
//     if (req.query.imei?.trim()) {
//       const s = req.query.imei.trim();
//       matchStage.$or = [
//         { imei: { $regex: s, $options: "i" } },
//         { serialNo: { $regex: s, $options: "i" } },
//       ];
//     }

//     /* ---------- AGGREGATION ---------- */
//     const pipeline = [
//       { $match: matchStage },
//       { $sort: { createdAt: -1 } },
//       {
//         $facet: {
//           data: [{ $skip: skip }, { $limit: limit }],
//           totalCount: [{ $count: "count" }],
//         },
//       },
//     ];

//     const [result] = await Device.aggregate(pipeline);
//     const data = result?.data || [];
//     const totalItems = result?.totalCount?.[0]?.count || 0;

//     return res.json({
//       success: true,
//       data,
//       pagination: {
//         currentPage: page,
//         limit,
//         totalItems,
//         totalPages: Math.ceil(totalItems / limit),
//       },
//     });
//   } catch (err) {
//     console.error("Device list error:", err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

export const getAllFaultyDevicesList = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      imei: imeiQuery = "",
      startDate,
      endDate,
    } = req.query;

    /* ================= AUTH ================= */
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authorization token required" });
    }

    const token = authHeader.replace("Bearer ", "");
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const role = String(decoded.role || "").toLowerCase();
    const adminId = decoded.adminId || null;
    const customerId =
      decoded.customerId ||
      decoded.customerID ||
      decoded.custId ||
      null;
    const endUserImei = decoded.imei || null;

    /* ================= ROLE BASED IMEI LIST ================= */
    let imeiList = null;

    // 🔥 IT ADMIN → ALL DEVICES
    if (role === "itadmin") {
      imeiList = null; // no restriction
    }

    // 🔒 END USER → ONLY TOKEN IMEI
    else if (role === "enduser") {
      if (!endUserImei) {
        return res.status(400).json({ message: "IMEI missing in token" });
      }
      imeiList = [String(endUserImei).trim()];
    }

    // 🔒 ADMIN / CUSTOMER USER
    else {
      const deviceQuery = {};

      if (role === "admin") {
        deviceQuery["currentDeviceOwner.ownerId"] = adminId;
      }

      if (role === "customeruser") {
        deviceQuery["currentDeviceCustomer.CustomerId"] = customerId;
      }

      const assignedDevices = await Device.find(deviceQuery)
        .select("imei")
        .lean();

      imeiList = assignedDevices
        .map((d) => String(d.imei || "").trim())
        .filter(Boolean);

      if (imeiList.length === 0) {
        return res.json({
          data: [],
          totalPages: 0,
          currentPage: Number(page),
          totalItems: 0,
        });
      }
    }


    /* ================= MATCH STAGE ================= */
    const matchStage = {};

    // 🔥 Role based IMEI restriction
    if (Array.isArray(imeiList)) {
      matchStage.imei = { $in: imeiList };
    }

    // 🔍 IMEI search override
    if (imeiQuery && imeiQuery.trim()) {
      matchStage.imei = imeiQuery.trim();
    }

    // 📅 Date filter
    if (startDate || endDate) {
      matchStage.createdAt = {};
      if (startDate) matchStage.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const e = new Date(endDate);
        e.setDate(e.getDate() + 1);
        matchStage.createdAt.$lte = e;
      }
    }

    const pageNum = Math.max(parseInt(page), 1);
    const limitNum = Math.min(Math.max(parseInt(limit), 1), 100);
    const skip = (pageNum - 1) * limitNum;

    /* ================= PIPELINE (UNCHANGED) ================= */
    const pipeline = [
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
    ];

    // 🔥 One latest fault per IMEI (only for main list)
    if (!imeiQuery) {
      pipeline.push(
        {
          $group: {
            _id: "$imei",
            doc: { $first: "$$ROOT" },
          },
        },
        { $replaceRoot: { newRoot: "$doc" } },
        { $sort: { createdAt: -1 } }
      );
    }

    pipeline.push(
      {
        $lookup: {
          from: "devices",
          localField: "imei",
          foreignField: "imei",
          as: "deviceInfo",
        },
      },
      {
        $addFields: {
          serialNo: {
            $ifNull: [
              { $arrayElemAt: ["$deviceInfo.serialNo", 0] },
              "N/A",
            ],
          },
        },
      },
      {
        $facet: {
          data: [
            { $skip: skip },
            { $limit: limitNum },
            { $project: { deviceInfo: 0, __v: 0 } },
          ],
          totalCount: [{ $count: "count" }],
        },
      }
    );

    /* ================= EXECUTE ================= */
    const [result] = await FaultyDeviceData.aggregate(pipeline);

    const data = result?.data || [];
    const totalItems = result?.totalCount?.[0]?.count || 0;

    return res.json({
      data,
      totalPages: Math.ceil(totalItems / limitNum),
      currentPage: pageNum,
      totalItems,
    });
  } catch (error) {
    console.error("Error fetching faulty devices:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
export const getPumpHistoryData = async (req, res) => {
  try {
    const { search, startDate, endDate, page = 1, limit = 500 } = req.query;

    /* ================= AUTH TOKEN ================= */
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authorization token required" });
    }

    const token = authHeader.replace("Bearer ", "");
    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const {
      role,
      adminId,
      customerId,
      imei,
      endUserId
    } = decoded;


    const tokenRole = String(role || "").toLowerCase();

    /* ================= DEVICE ACCESS LOGIC ================= */
    let deviceQuery = {};
    let imeiList = [];

    // 🔹 IT ADMIN → ALL DEVICES
    if (tokenRole === "itadmin") {
      const devices = await Device.find({ imei: { $exists: true } })
        .select("imei")
        .lean();

      imeiList = devices.map(d => d.imei);
    }

    // 🔹 ADMIN → ONLY OWNED DEVICES
    else if (tokenRole === "admin") {
      const devices = await Device.find({
        "currentDeviceOwner.ownerId": adminId
      })
        .select("imei")
        .lean();

      imeiList = devices.map(d => d.imei);
    }

    // 🔹 CUSTOMER USER → ONLY ASSIGNED DEVICES
    else if (tokenRole === "customeruser") {
      const devices = await Device.find({
        "currentDeviceCustomer.CustomerId": customerId
      })
        .select("imei")
        .lean();

      imeiList = devices.map(d => d.imei);
    }

    // 🔹 END USER → ONLY OWN IMEI
    else if (tokenRole === "enduser") {
      if (!imei) {
        return res.status(400).json({
          success: false,
          message: "IMEI not found in token"
        });
      }

      imeiList = [imei];
    }


    // 🔹 UNAUTHORIZED ROLE
    else {
      return res.status(403).json({
        success: false,
        message: "Not authorised to view pump history"
      });
    }

    /* ================= NO DEVICES ================= */
    if (imeiList.length === 0) {
      return res.json({
        success: true,
        total: 0,
        data: [],
        pagination: {
          total: 0,
          page: Number(page),
          limit: Number(limit),
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false
        }
      });
    }

    /* ================= HISTORY QUERY ================= */
    const query = {
      "payload.IMEI": { $in: imeiList }
    };

    if (search) {
      query.$and = [
        { "payload.IMEI": { $in: imeiList } },
        {
          $or: [
            { "payload.IMEI": search },
            { "payload.ASN_11": { $regex: search, $options: "i" } }
          ]
        }
      ];
    }


    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    /* ================= PAGINATION ================= */
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [total, history] = await Promise.all([
      PumpHistoryData.countDocuments(query),
      PumpHistoryData.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean()
    ]);

    return res.json({
      success: true,
      total,
      data: history,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        hasNextPage: pageNum * limitNum < total,
        hasPreviousPage: pageNum > 1
      }
    });

  } catch (err) {
    console.error("getPumpHistoryData ERROR:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};
export const getDeviceHistory = async (req, res) => {
  try {
    const { imei } = req.params;
    const { from, to } = req.query;

    const query = { imei };

    if (from && to) {
      query.timestamp = {
        $gte: new Date(from),
        $lte: new Date(to)
      };
    }

    // console.log("imei-->",imei,typeof imei);

    const latestData = await PumpData.findOne({ imei: imei })
      .sort({ timestamp: -1 })
      .lean();


    if (!latestData) {
      return res.status(404).json({
        error: 'No data found for this device' + (from && to ? ' in the specified date range' : ''),
        data: [] // Return empty array to maintain consistent structure
      });
    }

    res.json([latestData]);

  } catch (error) {
    console.error('Error fetching device history-->>:', error);
    res.status(500).json({
      error: 'Internal server error',
      data: [] // Maintain array format even in error responses
    });
  }
};
export const getSingleDeviceData = async (req, res) => {
  try {
    const { imei } = req.params;

    const deviceData = await Device.findOne({ imei: imei })

    if (!deviceData) {
      return res.status(404).json({
        error: 'No Device Found with this imei number',
        data: [] // Return empty array to maintain consistent structure
      });
    }

    res.status(200).json({
      message: "device data fetch succcessfully",
      data: deviceData,
    });

  } catch (error) {
    console.error('Error fetching device history-->>:', error);
    res.status(500).json({
      error: 'Internal server error',
      data: [] // Maintain array format even in error responses
    });
  }
};
export const getDevices = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    // Build base filter
    const filter = {};

    // Role-based filtering
    // Admin / itadmin => no filter (see all)
    const adminRoles = ['admin', 'itadmin', 'superadmin']; // extend as needed
    if (!adminRoles.includes((user.role || '').toLowerCase())) {
      // Non-admins: apply narrow filters
      const roleLower = (user.role || '').toLowerCase();

      if (roleLower === 'customer' || user.customerId) {
        // Show devices assigned to this customer
        const customerId = user.customerId;
        if (!customerId) {
          return res.status(400).json({ success: false, message: 'Customer token missing customerId' });
        }
        filter['currentDeviceCustomer.CustomerId'] = customerId;
      } else if (roleLower === 'user') {
        // Show devices assigned to this specific user (owner)
        // assume req.user.id or req.user._id contains user id
        const userId = user.id || user._id;
        if (!userId) {
          return res.status(400).json({ success: false, message: 'User token missing id' });
        }
        filter['currentDeviceOwner.userId'] = userId;
      } else {
        // any other role — restrict by company/customer if you want, else keep conservative:
        if (user.customerId) {
          filter['currentDeviceCustomer.CustomerId'] = user.customerId;
        }
      }
    }

    // Optional: add search across serialNo, imei, customerName, mobileNumber
    const search = (req.query.search || '').trim();
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); // escape + case-insensitive
      filter.$or = [
        { serialNo: regex },
        { imei: regex },
        { 'currentDeviceCustomer.CustomerName': regex },
        { mobileNumber: regex },
      ];
    }

    // Pagination params
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '25', 10)));
    const skip = (page - 1) * limit;

    // Sorting: default by updatedAt desc, allow ?sort=field:asc|desc
    let sort = { updatedAt: -1 };
    if (req.query.sort) {
      const [field, dir] = req.query.sort.split(':');
      if (field) sort = { [field]: dir === 'asc' ? 1 : -1 };
    }

    // Count & fetch
    const [total, devices] = await Promise.all([
      Device.countDocuments(filter),
      Device.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean()
    ]);

    const pages = Math.ceil(total / limit);

    return res.json({
      success: true,
      total,
      count: devices.length,
      page,
      pages,
      data: devices
    });
  } catch (err) {
    console.error('getDevices error:', err);
    return res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};
export const getMqttDeviceData = async (req, res) => {
  try {
    const { imei } = req.params;
    const device = await Device.findOne({
      $or: [
        { imei: imei },
        { serialNo: imei }
      ]
    }).lean();

    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }

    const mqttConsumer = getMQTTConsumerInstance();
    const live = mqttConsumer?.devices?.get(device.imei);

    if (!live) {
      return res.json({
        online: false,
        motor: 'OFF',
        signal: '--',
        lastUpdate: '--',
        deviceId: device.serialNo
      });
    }

    return res.json({
      online: true,
      motor: live.MOTOR === 1 ? 'ON' : 'OFF',
      signal: live.RSSI ?? '--',
      lastUpdate: live.TIMESTAMP
        ? new Date(live.TIMESTAMP).toISOString()
        : '--',
      deviceId: device.serialNo
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
export const updateServerIndex = async (req, res) => {
  try {
    const { serialNo, ServerIndex } = req.body;

    /* ---------- BASIC VALIDATION ---------- */
    if (!serialNo) {
      return res.status(400).json({
        success: false,
        message: "serialNo is required",
      });
    }

    if (![1, 2, 3].includes(Number(ServerIndex))) {
      return res.status(400).json({
        success: false,
        message: "ServerIndex must be 1 or 3",
      });
    }

    /* ---------- AUTH ---------- */
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token required" });
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const role = String(decoded.role || "").toLowerCase();

    // Only itAdmin allowed
    if (!["admin", "itadmin"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Only itAdmin can update server index",
      });
    }

    /* ---------- UPDATE ---------- */
    const device = await Device.findOneAndUpdate(
      { serialNo },
      {
        $set: {
          ServerIndex: Number(ServerIndex),
        },
      },
      { new: true }
    );

    if (!device) {
      return res.status(404).json({
        success: false,
        message: "Device not found",
      });
    }

    return res.json({
      success: true,
      message: "Server index updated successfully",
      data: {
        serialNo: device.serialNo,
        ServerIndex: device.ServerIndex,
        updatedAt: device.updatedAt,
      },
    });
  } catch (err) {
    console.error("Update serverIndex error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
export const bulkUpdateServerIndexByIMEI = async (req, res) => {
  try {
    const rows = req.body;

    if (!Array.isArray(rows) || !rows.length) {
      return res.status(400).json({ success: false, message: "Invalid data" });
    }

    const result = { success: [], failed: [] };

    for (const r of rows) {
      const imei = r.imei;
      const serverIndex = Number(r.serverIndex ?? r.ServerIndex);

      if (!imei || ![1, 2, 3].includes(serverIndex)) {
        result.failed.push({ imei, reason: "Invalid serverIndex" });
        continue;
      }

      const device = await Device.findOneAndUpdate(
        { imei },
        { $set: { ServerIndex: serverIndex } },
        { new: true }
      );

      if (!device) {
        result.failed.push({ imei, reason: "Device not found" });
        continue;
      }

      result.success.push({ imei, ServerIndex: device.ServerIndex });
    }

    return res.json({
      success: true,
      summary: {
        total: rows.length,
        success: result.success.length,
        failed: result.failed.length,
      },
      result,
    });

  } catch (err) {
    console.error("Bulk update error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
// ====================== For MES ============================//
// ====================== For MES ============================//
// ====================== For MES ============================//

export const createDeviceBasic = async (req, res) => {
  try {
    const { serialNo, deviceType, imei, currentDeviceOwner } = req.body;

    if (!serialNo || !deviceType) {
      return res.status(400).json({
        success: false,
        message: "serialNo and deviceType are required"
      });
    }

    //  Duplicate check safely
    const duplicateQuery = [{ serialNo }];
    if (imei) duplicateQuery.push({ imei });

    const existingDevice = await Device.findOne({
      $or: duplicateQuery
    });

    if (existingDevice) {
      return res.status(400).json({
        success: false,
        message: "Device with same serialNo or IMEI already exists"
      });
    }

    //  Only now create device
    const newDevice = await Device.create({
      serialNo,
      deviceType,
      imei: imei || null,
      currentDeviceOwner: {
        ownerId: currentDeviceOwner?.ownerId || null,
        ownerName: currentDeviceOwner?.ownerName || null
      }
    });

    //  Find MQTT client
    const mqttClient = await MQTTClientDetails.findOne({
      clientCode: "001"
    });

    if (!mqttClient) {
      // rollback device if MQTT client not found
      await Device.findByIdAndDelete(newDevice._id);

      return res.status(404).json({
        success: false,
        message: "MQTT Client not found"
      });
    }

    // Double safety: mapping check
    const alreadyMapped = mqttClient.devices.find(
      d => d.deviceId === serialNo
    );

    if (alreadyMapped) {
      await Device.findByIdAndDelete(newDevice._id);

      return res.status(400).json({
        success: false,
        message: "Device already mapped"
      });
    }

    //  Add to MQTT
    mqttClient.devices.push({
      deviceId: serialNo,
      deviceRef: newDevice._id
    });

    await mqttClient.save();

    //  OTA INIT — Only after everything successful
    if (imei) {
      otaState[imei] = {
        targetVersion: "3.25",
        retryCount: 0,
        lastVersionSeen: null,
        otaCycle: 0,
        status: "PENDING",
        otaInitiatedAt: null,
        lastHistoryTs: null,
      };

      console.log("AUTO OTA INITIATED FOR:", imei);
    }

    res.status(201).json({
      success: true,
      message: "Device created and added successfully",
      device: newDevice
    });

  } catch (error) {
    console.error("Create Device Error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error"
    });
  }
};

//  new fota methods

// export const createDeviceBasic = async (req, res) => {
//   try {
//     const { serialNo, deviceType, imei, currentDeviceOwner } = req.body;

//     if (!serialNo || !deviceType) {
//       return res.status(400).json({
//         success: false,
//         message: "serialNo and deviceType are required"
//       });
//     }

//     //  Duplicate check safely
//     const duplicateQuery = [{ serialNo }];
//     if (imei) duplicateQuery.push({ imei });

//     const existingDevice = await Device.findOne({
//       $or: duplicateQuery
//     });

//     if (existingDevice) {
//       return res.status(400).json({
//         success: false,
//         message: "Device with same serialNo or IMEI already exists"
//       });
//     }

//     //  Only now create device
//     const newDevice = await Device.create({
//       serialNo,
//       deviceType,
//       imei: imei || null,
//       currentDeviceOwner: {
//         ownerId: currentDeviceOwner?.ownerId || null,
//         ownerName: currentDeviceOwner?.ownerName || null
//       }
//     });

//     //  Find MQTT client
//     const mqttClient = await MQTTClientDetails.findOne({
//       clientCode: "001"
//     });

//     if (!mqttClient) {
//       // rollback device if MQTT client not found
//       await Device.findByIdAndDelete(newDevice._id);

//       return res.status(404).json({
//         success: false,
//         message: "MQTT Client not found"
//       });
//     }

//     // Double safety: mapping check
//     const alreadyMapped = mqttClient.devices.find(
//       d => d.deviceId === serialNo
//     );

//     if (alreadyMapped) {
//       await Device.findByIdAndDelete(newDevice._id);

//       return res.status(400).json({
//         success: false,
//         message: "Device already mapped"
//       });
//     }

//     //  Add to MQTT
//     mqttClient.devices.push({
//       deviceId: serialNo,
//       deviceRef: newDevice._id
//     });

//     await mqttClient.save();
//     const versionConfig = await DeviceVersionConfig.findOne({ deviceType });
//     //  OTA INIT — Only after everything successful
//     if (imei) {
//       otaState[imei] = {
//         targetVersion: versionConfig?.latestVersion || "0.00",
//         retryCount: 0,
//         lastVersionSeen: null,
//         otaCycle: 0,
//         status: "PENDING",
//         otaInitiatedAt: null,
//         lastHistoryTs: null,
//       };
//       console.log("AUTO OTA INITIATED FOR:", imei);
//     }

//     res.status(201).json({
//       success: true,
//       message: "Device created and added successfully",
//       device: newDevice
//     });

//   } catch (error) {
//     console.error("Create Device Error:", error);
//     res.status(500).json({
//       success: false,
//       message: "Internal Server Error"
//     });
//   }
// }

// New Controller For Device Summery 

// export const getDashboardSummary = async (req, res) => {
//   try {
//     let user = req.user;

//     if (!user) {
//       const token = req.headers.authorization?.replace("Bearer ", "");
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);

//       user = {
//         role: decoded.role,
//         adminId: decoded.adminId,
//         customerId: decoded.customerId,
//       };
//     }

//     const role = String(user.role || "").toLowerCase();

//     let filter = {};

//     // ---------------- Role Filter ----------------

//     if (role === "itadmin" || role === "superadmin") {
//       filter = {};
//     } else if (role === "admin") {
//       filter["currentDeviceOwner.ownerId"] = user.adminId;
//     } else if (role === "customer" || role === "customeruser") {
//       filter["currentDeviceCustomer.CustomerId"] = user.customerId;
//     }

//     // ---------------- Fetch only required fields ----------------

//     const devices = await Device.find(
//       filter,
//       {
//         status: 1,
//         motorStatus: 1,
//         lastHeartbeat: 1,
//         lastData: 1,
//         imei: 1
//       }
//     ).lean();

//     let online = 0;
//     let offline = 0;
//     let total = devices.length;

//     // const ONE_HOUR = 60 * 60 * 1000;
//     const ONE_HOUR = 1000;
//     const now = Date.now();

//     devices.forEach((device) => {

//       const lastTime =
//         device?.lastData?.TIMESTAMP ||
//         device?.lastHeartbeat ||
//         null;

//       if (!lastTime) {
//         offline++;
//         return;
//       }

//       const diff = now - new Date(lastTime).getTime();

//       if (diff <= ONE_HOUR) {
//         online++;
//       } else {
//         offline++;
//       }

//     });

//     return res.json({
//       success: true,
//       data: {
//         online,
//         offline,
//         faulty: 0, // next step me karenge
//         total
//       }
//     });

//   } catch (err) {
//     console.error("Dashboard Summary Error:", err);

//     return res.status(500).json({
//       success: false,
//       message: err.message
//     });
//   }
// };


export const getDashboardSummary = async (req, res) => {
  try {
    let user = req.user;

    if (!user) {
      const token = req.headers.authorization?.replace("Bearer ", "");
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      user = {
        role: decoded.role,
        adminId: decoded.adminId,
        customerId: decoded.customerId,
      };
    }

    const role = String(user.role || "").toLowerCase();

    let filter = {};

    if (role === "itadmin" || role === "superadmin") {
      filter = {};
    } else if (role === "admin") {
      filter["currentDeviceOwner.ownerId"] = user.adminId;
    } else if (role === "customer" || role === "customeruser") {
      filter["currentDeviceCustomer.CustomerId"] = user.customerId;
    }

    const devices = await Device.find(filter, {
      status: 1,
      motorStatus: 1,
      lastHeartbeat: 1,
      lastData: 1,
      imei: 1
    }).lean();

    let online = 0;
    let offline = 0;
    let faulty = 0;

    const total = devices.length;

    // 5 hours threshold
    // CHANGE reset time to 5 houre
    // const ONLINE_THRESHOLD = 5 * 60 * 60 * 1000;
    const ONLINE_THRESHOLD = 10000;

    const now = Date.now();

    devices.forEach((device) => {

      const timestamp =
        device?.lastData?.TIMESTAMP ||
        device?.lastHeartbeat;

      if (!timestamp) {
        offline++;
        return;
      }

      // Handle MongoDB and device timestamp formats
      const lastTime = new Date(
        typeof timestamp === "string"
          ? timestamp.replace(" ", "T")
          : timestamp
      ).getTime();

      if (isNaN(lastTime) || lastTime > now) {
        offline++;
        return;
      }

      const diff = now - lastTime;

      // Faulty device
      if (Number(device?.lastData?.FAULTCODE) !== 0 &&
        device?.lastData?.FAULTCODE !== undefined) {
        faulty++;
      }

      // Online device
      if (
        Number(device?.lastData?.ONLINE) === 1 &&
        diff <= ONLINE_THRESHOLD
      ) {
        online++;
      } else {
        offline++;
      }

    });

    return res.json({
      success: true,
      data: {
        online,
        offline,
        faulty,
        total
      }
    });

  } catch (err) {
    console.error("Dashboard Summary Error:", err);

    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};


export const getDashboardMap = async (req, res) => {
  try {

    let user = req.user;

    if (!user) {
      const token = req.headers.authorization?.replace("Bearer ", "");
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      user = {
        role: decoded.role,
        adminId: decoded.adminId,
        customerId: decoded.customerId,
      };
    }

    const role = String(user.role || "").toLowerCase();

    let filter = {};

    if (role === "itadmin" || role === "superadmin") {

      filter = {};

    } else if (role === "admin") {

      filter["currentDeviceOwner.ownerId"] = user.adminId;

    } else if (role === "customer" || role === "customeruser") {

      filter["currentDeviceCustomer.CustomerId"] = user.customerId;

    }

    const devices = await Device.find(
      filter,
      {
        imei: 1,
        serialNo: 1,
        location: 1,
        status: 1,
        motorStatus: 1,
        lastHeartbeat: 1,
        lastData: 1,
        mobileNumber: 1
      }
    ).lean();

    return res.json({
      success: true,
      total: devices.length,
      data: devices
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

// function deleteDevice
export const deleteDevice = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Find device first to obtain _id, imei, and serialNo
    let device = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      device = await Device.findById(id);
    }
    if (!device) {
      device = await Device.findOne({ imei: id });
    }
    if (!device) {
      device = await Device.findOne({ serialNo: id });
    }

    if (!device) {
      return res.status(404).json({
        success: false,
        message: "Device not found",
      });
    }

    const deviceId = device._id;
    const imei = device.imei;
    const serialNo = device.serialNo;

    // 2. Delete from Device model
    const deleted = await Device.findByIdAndDelete(deviceId);

    // 3. Delete all matching records from FaultyDeviceData, PumpHistoryData & PumpData
    const identifiers = [imei, serialNo, id].filter(Boolean);
    const historyDeleteFilter = {
      $or: [
        { imei: { $in: identifiers } },
        { serialNo: { $in: identifiers } },
      ],
    };

    const [faultyDeleteRes, pumpHistoryDeleteRes, pumpDataDeleteRes] = await Promise.all([
      FaultyDeviceData.deleteMany(historyDeleteFilter),
      PumpHistoryData.deleteMany(historyDeleteFilter),
      PumpData.deleteMany(historyDeleteFilter),
    ]);

    // 4. In MQTTClientDetails, find and remove this device from the devices array
    const pullCondition = {
      $or: [
        { deviceRef: deviceId },
        ...(serialNo ? [{ deviceId: serialNo }] : []),
        ...(imei ? [{ deviceId: imei }] : []),
        { deviceId: String(deviceId) },
        ...(id ? [{ deviceId: String(id) }] : []),
      ],
    };

    await MQTTClientDetails.updateMany(
      {},
      { $pull: { devices: pullCondition } }
    );

    // Also deduplicate any remaining entries in MQTTClientDetails devices array
    const mqttClients = await MQTTClientDetails.find({}).lean();
    for (const client of mqttClients) {
      if (Array.isArray(client.devices) && client.devices.length > 0) {
        const seen = new Set();
        const uniqueDevices = [];
        let hasDuplicates = false;

        for (const item of client.devices) {
          const itemDevId = item.deviceId ? String(item.deviceId).trim() : "";
          const itemRefId = item.deviceRef?._id
            ? String(item.deviceRef._id)
            : (item.deviceRef ? String(item.deviceRef) : "");

          const key = itemDevId || itemRefId;
          if (!key || seen.has(key)) {
            hasDuplicates = true;
          } else {
            seen.add(key);
            uniqueDevices.push({
              deviceId: itemDevId,
              deviceRef: item.deviceRef?._id || item.deviceRef,
            });
          }
        }

        if (hasDuplicates) {
          await MQTTClientDetails.updateOne(
            { _id: client._id },
            { $set: { devices: uniqueDevices } }
          );
        }
      }
    }

    try {
      await refreshDeviceCache();
    } catch (cacheErr) {
      console.warn("Failed to refresh device cache:", cacheErr.message);
    }

    return res.status(200).json({
      success: true,
      message: "Device deleted successfully from Device, FaultyDeviceData, PumpHistoryData, PumpData, and MQTTClientDetails",
      data: {
        device: deleted,
        deletedFaultyCount: faultyDeleteRes?.deletedCount || 0,
        deletedPumpHistoryCount: pumpHistoryDeleteRes?.deletedCount || 0,
        deletedPumpDataCount: pumpDataDeleteRes?.deletedCount || 0,
      },
    });
  } catch (err) {
    console.error("Delete Device Error:", err);
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to delete device",
    });
  }
};

/* ================= EDIT / UPDATE SINGLE DEVICE ================= */
export const updateDevice = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization token required",
      });
    }

    const token = authHeader.replace("Bearer ", "");
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    const { role } = decoded;
    const tokenRole = String(role || "").toLowerCase();

    if (!["admin", "itadmin"].includes(tokenRole)) {
      return res.status(403).json({
        success: false,
        message: "Sorry you are not authorised",
      });
    }

    const { id } = req.params;
    const { deviceType, serialNo, imei, mobileNumber, simNumber, customerId } = req.body;

    // 1. Locate device by id, imei, or serialNo
    let device = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      device = await Device.findById(id);
    }
    if (!device) {
      device = await Device.findOne({ imei: id });
    }
    if (!device) {
      device = await Device.findOne({ serialNo: id });
    }

    if (!device) {
      return res.status(404).json({
        success: false,
        message: "Device not found",
      });
    }

    // 2. Validate required fields
    if (!serialNo || !String(serialNo).trim()) {
      return res.status(400).json({
        success: false,
        message: "serialNo is required",
      });
    }

    if (!deviceType || !String(deviceType).trim()) {
      return res.status(400).json({
        success: false,
        message: "deviceType is required",
      });
    }

    const trimmedSerialNo = String(serialNo).trim();
    const trimmedDeviceType = String(deviceType).trim();
    const trimmedImei = imei ? String(imei).trim() : undefined;
    const trimmedMobile = mobileNumber ? String(mobileNumber).trim() : undefined;
    const trimmedSim = simNumber ? String(simNumber).trim() : undefined;

    // 3. Duplicate checks against OTHER devices (serialNo and imei only)
    const duplicateOr = [];
    if (trimmedSerialNo) {
      duplicateOr.push({ serialNo: trimmedSerialNo });
    }
    if (trimmedImei) {
      duplicateOr.push({ imei: trimmedImei });
    }

    if (duplicateOr.length > 0) {
      const existing = await Device.findOne({
        _id: { $ne: device._id },
        $or: duplicateOr,
      });

      if (existing) {
        const dupFields = [];
        if (existing.serialNo === trimmedSerialNo) dupFields.push("serialNo");
        if (trimmedImei && existing.imei === trimmedImei) dupFields.push("imei");

        return res.status(400).json({
          success: false,
          message: `Duplicate value found for: ${dupFields.join(", ")}`,
        });
      }
    }

    // 4. Customer assignment logic
    let currentDeviceCustomer = device.currentDeviceCustomer || null;
    let parentId = device.parentId;

    if (customerId !== undefined) {
      if (customerId && String(customerId).trim()) {
        const customer = await CustomerUser.findOne({
          customerId: String(customerId).trim(),
        }).lean();

        if (!customer) {
          return res.status(400).json({
            success: false,
            message: "Invalid customerId",
          });
        }

        currentDeviceCustomer = {
          CustomerId: customer.customerId,
          CustomerName: customer.customerName,
        };
        parentId = customer.customerId;
      } else {
        // Unassign customer
        currentDeviceCustomer = null;
        parentId = decoded.id || null;
      }
    }

    const previousImei = device.imei;

    // 5. Apply updates (ONLY in Device table)
    device.deviceType = trimmedDeviceType;
    device.serialNo = trimmedSerialNo;
    if (trimmedImei !== undefined) device.imei = trimmedImei;
    if (trimmedMobile !== undefined) device.mobileNumber = trimmedMobile;
    if (trimmedSim !== undefined) device.simNumber = trimmedSim;
    device.currentDeviceCustomer = currentDeviceCustomer;
    device.parentId = parentId;

    const updatedDevice = await device.save();

    // 6. If IMEI changed, handle MQTT subscription
    if (trimmedImei && trimmedImei !== previousImei) {
      try {
        const mqttConsumer = getMQTTConsumerInstance();
        if (mqttConsumer?.subscribeToDevice) {
          await mqttConsumer.subscribeToDevice(trimmedImei);
          console.log(`MQTT subscribed for updated IMEI: ${trimmedImei}`);
        }
      } catch (mqttErr) {
        console.error(`MQTT subscription failed for updated IMEI (${trimmedImei})`, mqttErr.message);
      }
    }

    // 7. Refresh cache if exists
    try {
      if (typeof refreshDeviceCache === "function") {
        await refreshDeviceCache();
      }
    } catch (cacheErr) {
      console.warn("Failed to refresh device cache:", cacheErr.message);
    }

    return res.status(200).json({
      success: true,
      message: "Device updated successfully",
      device: updatedDevice,
    });
  } catch (error) {
    console.error("updateDevice error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
