// import mongoose from 'mongoose';

// const DeviceSchema = new mongoose.Schema({
//   imei: {
//     type: String,
//     required: false,
//     default: null,
//   },
//   deviceType: {
//     type: String,
//     required: true,
//   },
//   parentId: {
//     type: String,
//     default: null
//   },
//   currentDeviceOwner: {
//     userId: {
//       type: String,
//       default: null
//     },
//     userName: {
//       type: String,
//       default: null
//     },
//     role: {
//       type: String,
//       default: null
//     }
//   },
//   serialNo: {
//     type: String,
//     required: true,
//     unique: true, // only serialNo should be unique
//   },
//   mobileNumber: {
//     type: String,
//     required: false,
//     default: null,
//     validate: {
//       validator: function (v) {
//         if (!v || v.trim() === '') return true;
//         // Only validate 10 digits - remove + sign requirement
//         return /^\d{10}$/.test(v);
//       },
//       message: props => `${props.value} is not a valid mobile number! Must be exactly 10 digits.`
//     }
//   },
//   simNumber: {
//     type: String,
//     required: false,
//     default: null,
//   },
//   lastHeartbeat: {
//     type: Date,
//     required: false,
//     default: null,
//   },
//   status: {
//     type: String,
//     enum: ['online', 'offline', 'fault'],
//     default: 'offline'
//   },
//   motorStatus: {
//     type: String,
//     enum: ['on', 'off', 'fault'],
//     default: 'off'
//   },
//   rssi: {
//     type: Number,
//     required: false,
//     default: null
//   },
//   location: {
//     type: {
//       type: String,
//       enum: ['Point'],
//       default: 'Point'
//     },
//     coordinates: {
//       type: [Number],
//       default: [0, 0],
//       validate: {
//         validator: function (v) {
//           return v.length === 2 &&
//             typeof v[0] === 'number' &&
//             typeof v[1] === 'number';
//         },
//         message: 'Coordinates must be an array of two numbers [longitude, latitude]'
//       }
//     }
//   },
//   lastData: mongoose.Schema.Types.Mixed
// }, { timestamps: true });


// export default mongoose.model('Device', DeviceSchema);










// // backend/models/Device.js
// import mongoose from 'mongoose';

// const DeviceSchema = new mongoose.Schema({
//   imei: {
//     type: String,
//     required: false,
//     default: null,
//   },
//   deviceType: {
//     type: String,
//     required: true,
//   },

//   currentDeviceCustomer: {
//     CustomerId: { type: String, default: null },
//     CustomerName: { type: String, default: null },
//   },
//   serialNo: {
//     type: String,
//     required: true,
//     unique: true,
//   },

//   // -------- mobileNumber: normalize on set + relaxed validator ----------
//   mobileNumber: {
//     type: String,
//     required: false,
//     default: null,
//     set: v => {
//       if (v === undefined || v === null) return null;
//       const s = String(v).trim();
//       if (!s) return null;
//       // keep only digits
//       const digits = s.replace(/\D/g, '');
//       return digits ? digits : null;
//     },
//     validate: {
//       validator: function (v) {
//         if (!v) return true; // allow null/empty
//         // Allow 10-15 digits (adjust upper bound if needed for your M2M SIMs)
//         return /^\d{10,15}$/.test(v);
//       },
//       message: props => `${props.value} is not a valid mobile number! Must be 10-15 digits.`
//     }
//   },

//   simNumber: {
//     type: String,
//     required: false,
//     default: null,
//   },
//   lastHeartbeat: {
//     type: Date,
//     required: false,
//     default: null,
//   },
//   status: {
//     type: String,
//     enum: ['online', 'offline', 'fault'],
//     default: 'offline'
//   },
//   motorStatus: {
//     type: String,
//     enum: ['on', 'off', 'fault'],
//     default: 'off'
//   },
//   rssi: {
//     type: Number,
//     required: false,
//     default: null
//   },
//   location: {
//     type: {
//       type: String,
//       enum: ['Point'],
//       default: 'Point'
//     },
//     coordinates: {
//       type: [Number],
//       default: [0, 0],
//       validate: {
//         validator: function (v) {
//           return v.length === 2 &&
//             typeof v[0] === 'number' &&
//             typeof v[1] === 'number';
//         },
//         message: 'Coordinates must be an array of two numbers [longitude, latitude]'
//       }
//     }
//   },
//   lastData: mongoose.Schema.Types.Mixed
// }, { timestamps: true });

// export default mongoose.model('Device', DeviceSchema);



import mongoose from 'mongoose';

const DeviceSchema = new mongoose.Schema({
  imei: {
    type: String,
    required: false,
    default: null,
  },
  deviceType: {
    type: String,
    required: true,
  },
  parentId: {
    type: String,
    default: null
  },
  currentDeviceCustomer: {
    CustomerId: { type: String, default: null },
    CustomerName: { type: String, default: null },
  },
  currentDeviceOwner: {
    ownerId: { type: String, default: null },
    ownerName: { type: String, default: null },
  },
  serialNo: {
    type: String,
    required: true,
    unique: true, // only serialNo should be unique
  },
  mobileNumber: {
    type: String,
    required: false,
    default: null,
    validate: {
      validator: function (v) {
        if (!v || v.trim() === '') return true;
        // Only validate 10 digits - remove + sign requirement
        return /^\d{10}$/.test(v);
      },
      message: props => `${props.value} is not a valid mobile number! Must be exactly 10 digits.`
    }
  },
  simNumber: {
    type: String,
    required: false,
    default: null,
  },
  lastHeartbeat: {
    type: Date,
    required: false,
    default: null,
  },
  status: {
    type: String,
    enum: ['online', 'offline', 'fault'],
    default: 'offline'
  },
  motorStatus: {
    type: String,
    enum: ['on', 'off', 'fault'],
    default: 'off'
  },
  rssi: {
    type: Number,
    required: false,
    default: null
  },
  ServerIndex: { type: Number, default: 1 },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0],
      validate: {
        validator: function (v) {
          return v.length === 2 &&
            typeof v[0] === 'number' &&
            typeof v[1] === 'number';
        },
        message: 'Coordinates must be an array of two numbers [longitude, latitude]'
      }
    }
  },
  lastData: mongoose.Schema.Types.Mixed
}, { timestamps: true });


export default mongoose.model('Device', DeviceSchema);
