import mongoose from 'mongoose';

const MQTTClientDetailsSchema = new mongoose.Schema({
  clientName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  clientCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    // validate: {
    //   validator: function(v) {
    //     return /^[A-Z0-9]{4,10}$/.test(v);
    //   },
    //   message: props => `${props.value} is not a valid client code! (4-10 alphanumeric characters)`
    // }
  },
  parentId: {
    type: String,
    default: null
  },
  ip: {
    type: String,
    required: true,
    validate: {
      validator: function (v) {
        return /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(v);
      },
      message: props => `${props.value} is not a valid IP address!`
    }
  },
  port: {
    type: Number,
    required: true,
    min: 1,
    max: 65535
  },
  // devices: [{
  //   deviceId: {
  //     type: String,
  //     required: true,
  //     trim: true,
  //     validate: {
  //       validator: async function(v) {
  //         // Check if device exists with this serialNo
  //         const device = await mongoose.model('Device').findOne({ serialNo: v });
  //         return !!device;
  //       },
  //       message: props => `Device with serial number ${props.value} does not exist!`
  //     }
  //   },
  //   deviceRef: {
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref: 'Device',
  //     required: true,
  //     validate: {
  //       validator: async function(v) {
  //         const device = await mongoose.model('Device').findById(v);
  //         return !!device && device.serialNo === this.deviceId;
  //       },
  //       message: 'Device reference does not match the provided serial number!'
  //     }
  //   }
  // }],

  devices: [{
    deviceId: {
      type: String,
      required: true,
      trim: true
    },
    deviceRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Device',
      required: true
    }
  }],

  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance'],
    default: 'active'
  },
  lastConnection: {
    type: Date,
    default: null
  },
  connectionCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
MQTTClientDetailsSchema.index({ clientName: 1 });
MQTTClientDetailsSchema.index({ 'devices.deviceId': 1 });
MQTTClientDetailsSchema.index({ 'devices.deviceRef': 1 });

// Virtual for populated devices
MQTTClientDetailsSchema.virtual('populatedDevices', {
  ref: 'Device',
  localField: 'devices.deviceRef',
  foreignField: '_id'
});

// Auto-populate devices on find
MQTTClientDetailsSchema.pre('find', function () {
  this.populate('devices.deviceRef');
});
MQTTClientDetailsSchema.pre('findOne', function () {
  this.populate('devices.deviceRef');
});

// Validate device references before saving
// MQTTClientDetailsSchema.pre('save', async function(next) {
//   for (const device of this.devices) {
//     const existingDevice = await mongoose.model('Device').findOne({ 
//       _id: device.deviceRef,
//       serialNo: device.deviceId
//     });

//     if (!existingDevice) {
//       throw new Error(`Device reference validation failed for ${device.deviceId}`);
//     }
//   }
//   next();
// });


MQTTClientDetailsSchema.pre('save', async function (next) {
  console.warn("⚠ Device reference validator temporarily disabled");
  next();
});


export default mongoose.model('MQTTClientDetails', MQTTClientDetailsSchema);

